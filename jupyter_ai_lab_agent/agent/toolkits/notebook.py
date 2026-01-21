import asyncio  # 导入异步IO模块，用于异步操作
import difflib  # 导入差异比较模块，用于文本差异计算
from functools import lru_cache  # 导入LRU缓存装饰器，用于缓存内核规范
import json  # 导入JSON处理模块，用于解析notebook文件
import os  # 导入操作系统接口模块，用于文件路径操作
import re  # 导入正则表达式模块，用于UUID验证
from typing import Any, Dict, List, Literal, Optional, Union  # 导入类型提示模块

import nbformat  # 导入notebook格式处理模块，用于读写.ipynb文件
from jupyter_ydoc import YNotebook  # 导入Yjs文档notebook接口，用于协作编辑
from pycrdt import Assoc, Text  # 导入CRDT数据结构，用于协作文本操作

from .jupyterlab import open_file  # 导入jupyterlab模块的打开文件函数

from .utils import (  # 导入工具函数
    get_file_id,  # 获取文件ID
    get_global_awareness,  # 获取全局感知状态
    get_jupyter_ydoc,  # 获取jupyter Y文档
    normalize_filepath,  # 标准化文件路径
)


def _is_uuid_like(value: str) -> bool:
    """Check if a string looks like a UUID v4"""
    if not isinstance(value, str):
        return False
    # UUID v4格式：8-4-4-4-12位十六进制字符
    uuid_pattern = r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"
    return bool(re.match(uuid_pattern, value, re.IGNORECASE))


def _is_index_like(value: str) -> bool:
    """Check if a string looks like a numeric index"""
    if not isinstance(value, str):
        return False
    try:
        # 尝试转换为整数，如果成功则是数字索引
        int(value)
        return True
    except ValueError:
        return False


async def _resolve_cell_id(file_path: str, cell_id_or_index: str) -> str:
    """
    Resolve a cell_id parameter that might be either a UUID or an index.
    If it's an index, convert it to the actual cell_id.
    """
    # 检查是否为UUID格式
    if _is_uuid_like(cell_id_or_index):
        # 如果是UUID，直接返回
        return cell_id_or_index
    elif _is_index_like(cell_id_or_index):
        # 如果是数字索引，转换为整数并获取对应的cell_id
        index = int(cell_id_or_index)
        try:
            # 从索引获取实际的cell_id
            actual_cell_id = await get_cell_id_from_index(file_path, index)
            return actual_cell_id
        except Exception as e:
            raise ValueError(f"Invalid cell index {index}: {str(e)}")
    else:
        # 假设是cell_id，让下游函数处理验证
        return cell_id_or_index


def clean_text(text: Union[str, list, None]) -> Optional[str]:
    """
    Clean and format text output.

    Args:
        text: Text data that might be string, list, or None

    Returns:
        Cleaned text string or None
    """
    # 如果文本为None，直接返回None
    if text is None:
        return None

    # 如果是列表，将所有元素转换为字符串并连接
    if isinstance(text, list):
        return "".join(str(item) for item in text)

    # 其他情况直接转换为字符串
    return str(text)


def process_notebook_output(output_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Process a Jupyter notebook cell output into a standardized format.

    Args:
        output_data: Raw output data from notebook cell

    Returns:
        Processed output dictionary with standardized format
    """
    # 获取输出类型
    output_type = output_data.get("output_type")

    # 处理流式输出（标准输出/错误输出）
    if output_type == "stream":
        return {
            "output_type": output_type,
            # 清理和格式化文本内容
            "text": clean_text(output_data.get("text", "")),
        }

    # 处理执行结果和显示数据（包含富媒体内容）
    elif output_type in ["execute_result", "display_data"]:
        data = output_data.get("data", {})
        return {
            "output_type": output_type,
            # 获取纯文本表示
            "text": clean_text(data.get("text/plain")),
            # 提取图片数据（如果有的话）
            "image": extract_image_data(data) if data else None,
        }

    # 处理错误输出
    elif output_type == "error":
        error_name = output_data.get("ename", "")
        error_value = output_data.get("evalue", "")
        traceback = output_data.get("traceback", [])

        # 格式化错误信息：错误名: 错误值 + 完整的堆栈跟踪
        error_text = f"{error_name}: {error_value}\n{chr(10).join(traceback)}"

        return {
            "output_type": output_type,
            "text": clean_text(error_text),
        }

    # 对于未知输出类型，直接返回原始数据
    return output_data


def extract_image_data(data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Extract image data from notebook output data (equivalent to qh6).

    Args:
        data: Output data dictionary that may contain various MIME types

    Returns:
        Extracted image data or None
    """
    # Jupyter notebook中常见的图片MIME类型
    image_mime_types = [
        "image/png",      # PNG图片
        "image/jpeg",     # JPEG图片
        "image/jpg",      # JPG图片（兼容性）
        "image/gif",      # GIF动画
        "image/svg+xml",  # SVG矢量图
    ]

    # 遍历所有支持的图片类型，查找第一个匹配的
    for mime_type in image_mime_types:
        if mime_type in data:
            return {"mime_type": mime_type, "data": data[mime_type]}

    # 如果没有找到图片数据，返回None
    return None


def format_notebook_cell(
    cell_data: Dict[str, Any],
    cell_index: int,
    language: str,
    include_full_outputs: bool = False,
) -> Dict[str, Any]:
    """
    Format a Jupyter notebook cell into a standardized format.

    Args:
        cell_data: Raw cell data from notebook JSON
        cell_index: Index of the cell in the notebook
        language: Programming language of the notebook
        include_full_outputs: Whether to include full outputs or truncate large ones
    """
    # 获取单元格ID，如果没有则使用默认格式
    cell_id = cell_data.get("id", f"cell-{cell_index}")

    # 创建标准化的单元格格式
    formatted_cell = {
        "cellType": cell_data["cell_type"],  # 单元格类型：code/markdown/raw
        # 处理单元格源代码（可能是列表或字符串）
        "source": "".join(cell_data["source"])
        if isinstance(cell_data["source"], list)
        else cell_data["source"],
        # 执行计数只对代码单元格有效
        "execution_count": cell_data.get("execution_count")
        if cell_data["cell_type"] == "code"
        else None,
        "cell_id": cell_id,  # 单元格唯一标识符
    }

    # 为代码单元格添加编程语言信息
    if cell_data["cell_type"] == "code":
        formatted_cell["language"] = language

    # 处理代码单元格的输出结果
    if cell_data["cell_type"] == "code" and cell_data.get("outputs"):
        # 对每个输出应用标准化处理
        processed_outputs = [
            process_notebook_output(output) for output in cell_data["outputs"]
        ]

        # 除非明确要求，否则截断大型输出以提高性能
        if not include_full_outputs and len(json.dumps(processed_outputs)) > 10000:
            formatted_cell["outputs"] = [
                {
                    "output_type": "stream",
                    "text": f"Outputs are too large to include. Use command with: cat <notebook_path> | jq '.cells[{cell_index}].outputs'",
                }
            ]
        else:
            # 包含完整的输出结果
            formatted_cell["outputs"] = processed_outputs

    return formatted_cell


async def read_notebook_cells(
    notebook_path: str, specific_cell_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Read and process cells from a Jupyter notebook file.

    Args:
        notebook_path: Path to the notebook file
        specific_cell_id: Optional cell ID to return only that cell

    Returns:
        List of formatted cell dictionaries

    Raises:
        FileNotFoundError: If notebook file doesn't exist
        ValueError: If specific cell ID is not found
    """
    # 标准化notebook文件路径
    resolved_path = normalize_filepath(notebook_path)

    # 以UTF-8编码打开并读取notebook文件
    with open(resolved_path, "r", encoding="utf-8") as file:
        notebook_data = json.load(file)

    # 从metadata中提取编程语言信息，默认使用python
    language = (
        notebook_data.get("metadata", {}).get("language_info", {}).get("name", "python")
    )

    # 如果请求特定的单元格
    if specific_cell_id:
        target_cell = None
        cell_index = -1

        # 遍历所有单元格查找匹配的ID
        for i, cell in enumerate(notebook_data["cells"]):
            if cell.get("id") == specific_cell_id:
                target_cell = cell
                cell_index = i
                break

        # 如果未找到目标单元格，抛出错误
        if target_cell is None:
            raise ValueError(f'Cell with ID "{specific_cell_id}" not found in notebook')

        # 返回单个格式化的单元格（包含完整输出）
        return [
            format_notebook_cell(
                target_cell, cell_index, language, include_full_outputs=True
            )
        ]

    # 返回所有单元格（截断大型输出以提高性能）
    return [
        format_notebook_cell(cell, index, language, include_full_outputs=False)
        for index, cell in enumerate(notebook_data["cells"])
    ]


async def read_notebook_json(file_path: str) -> Dict[str, Any]:
    """Returns the complete notebook content as a JSON dictionary.

    This function reads a Jupyter notebook file and returns its content as a
    dictionary representation of the JSON structure.

    Args:
        file_path:
            The relative path to the notebook file on the filesystem.

    Returns:
        A dictionary containing the complete notebook structure.
    """
    try:
        file_path = normalize_filepath(file_path)
        with open(file_path, "r", encoding="utf-8") as f:
            notebook_dict = json.load(f)
            return notebook_dict
    except Exception:
        raise


async def get_cell_id_from_index(file_path: str, cell_index: int) -> str:
    """Finds the cell_id of the cell at a specific cell index.

    This function reads a Jupyter notebook file and returns the UUID of the cell
    at the specified index position.

    Args:
        file_path:
            The relative path to the notebook file on the filesystem.
        cell_index:
            The index of the cell to find the ID for.

    Returns:
        The UUID of the cell at the specified index, or None if the index is out of range
        or if the cell does not have an ID.
    """
    try:
        file_path = normalize_filepath(file_path)
        cell_id = None
        notebook_json = await read_notebook_json(file_path)
        cells = notebook_json["cells"]

        if 0 <= cell_index < len(cells):
            cell_id = cells[cell_index].get("id")
        else:
            cell_id = None

        if cell_id is None:
            raise ValueError("No cell_id found, use `insert_cell` based on cell index")

        return cell_id

    except Exception:
        raise


async def add_cell(
    file_path: str,
    content: str | None = None,
    cell_id: str | None = None,
    add_above: bool = False,
    cell_type: Literal["code", "markdown", "raw"] = "code",
):
    """Adds a new cell to the Jupyter notebook above or below a specified cell.

    This function adds a new cell to a Jupyter notebook. It first attempts to use
    the in-memory YDoc representation if the notebook is currently active. If the
    notebook is not active, it falls back to using the filesystem to read, modify,
    and write the notebook file directly.

    Args:
        file_path:
            The relative path to the notebook file on the filesystem.
        content:
            The content of the new cell. If None, an empty cell is created.
        cell_id:
            The UUID of the cell to add relative to, or a numeric index as string. If None,
            the cell is added at the end of the notebook.
        add_above:
            If True, the cell is added above the specified cell. If False,
            it's added below the specified cell.
        cell_type:
            The type of cell to add ("code", "markdown", "raw").

    Returns:
        None
    """
    try:
        # 标准化文件路径
        file_path = normalize_filepath(file_path)
        # 如果提供了cell_id，将其解析为实际的cell_id（可能是索引）
        resolved_cell_id = (
            await _resolve_cell_id(file_path, cell_id) if cell_id else None
        )

        # 获取文件ID并尝试获取YDoc（用于协作编辑）
        file_id = await get_file_id(file_path)
        ydoc: YNotebook = await get_jupyter_ydoc(file_id)

        # 如果notebook当前处于活跃状态（在内存中有YDoc表示），使用协作编辑
        if ydoc:
            cells_count = ydoc.cell_number  # 获取当前单元格数量
            # 如果指定了参考单元格，获取其索引
            cell_index = (
                _get_cell_index_from_id_ydoc(ydoc, resolved_cell_id)
                if resolved_cell_id
                else None
            )
            # 确定插入位置
            insert_index = _determine_insert_index(cells_count, cell_index, add_above)

            # 创建新的单元格对象
            cell = {
                "cell_type": cell_type,
                "source": "",
            }
            ycell = ydoc.create_ycell(cell)  # 创建Yjs单元格
            # 在指定位置插入新单元格
            if insert_index >= cells_count:
                ydoc.ycells.append(ycell)  # 添加到末尾
            else:
                ydoc.ycells.insert(insert_index, ycell)  # 插入到指定位置
            # 协作式写入单元格内容
            await write_to_cell_collaboratively(ydoc, ycell, content or "")

        # 如果notebook未处于活跃状态，使用文件系统直接读写
        else:
            # 读取notebook文件
            with open(file_path, "r", encoding="utf-8") as f:
                notebook = nbformat.read(f, as_version=nbformat.NO_CONVERT)

            cells_count = len(notebook.cells)
            # 获取参考单元格的索引
            cell_index = (
                _get_cell_index_from_id_nbformat(notebook, resolved_cell_id)
                if resolved_cell_id
                else None
            )
            # 确定插入位置
            insert_index = _determine_insert_index(cells_count, cell_index, add_above)

            # 根据单元格类型创建相应的nbformat单元格
            if cell_type == "code":
                notebook.cells.insert(
                    insert_index, nbformat.v4.new_code_cell(source=content or "")
                )
            elif cell_type == "markdown":
                notebook.cells.insert(
                    insert_index, nbformat.v4.new_markdown_cell(source=content or "")
                )
            else:
                notebook.cells.insert(
                    insert_index, nbformat.v4.new_raw_cell(source=content or "")
                )

            # 将修改后的notebook写回文件
            with open(file_path, "w", encoding="utf-8") as f:
                nbformat.write(notebook, f)

    except Exception:
        raise


async def delete_cell(file_path: str, cell_id: str):
    """Removes a notebook cell with the specified cell ID.

    This function deletes a cell from a Jupyter notebook. It first attempts to use
    the in-memory YDoc representation if the notebook is currently active. If the
    notebook is not active, it falls back to using the filesystem to read, modify,
    and write the notebook file directly using nbformat.

    Args:
        file_path: The relative path to the notebook file on the filesystem.
        cell_id: The UUID of the cell to delete, or a numeric index as string.

    Returns:
        None
    """
    try:
        file_path = normalize_filepath(file_path)
        # Resolve cell_id in case it's an index
        resolved_cell_id = await _resolve_cell_id(file_path, cell_id)

        file_id = await get_file_id(file_path)
        ydoc = await get_jupyter_ydoc(file_id)

        if ydoc:
            cell_index = _get_cell_index_from_id_ydoc(ydoc, resolved_cell_id)
            if cell_index is not None and 0 <= cell_index < len(ydoc.ycells):
                del ydoc.ycells[cell_index]
            else:
                pass  # Cell not found in ydoc
        else:
            with open(file_path, "r", encoding="utf-8") as f:
                notebook = nbformat.read(f, as_version=nbformat.NO_CONVERT)

            cell_index = _get_cell_index_from_id_nbformat(notebook, resolved_cell_id)
            if cell_index is not None and 0 <= cell_index < len(notebook.cells):
                notebook.cells.pop(cell_index)
                with open(file_path, "w", encoding="utf-8") as f:
                    nbformat.write(notebook, f)
            else:
                pass  # Cell not found in notebook

        if cell_index is None:
            raise ValueError(f"Could not find cell index for {cell_id=}")

    except Exception:
        raise


def get_cursor_details(
    cell_source: Text, start_index: int, stop_index: Optional[int] = None
) -> Dict[str, Any]:
    """
    Creates cursor details for collaborative notebook cursor positioning.

    This function constructs the cursor details object required by the YNotebook
    awareness system to show cursor positions in collaborative editing environments.
    It handles both single cursor positions and text selections.

    Args:
        cell_source: The YText source object representing the cell content
        start_index: The starting position of the cursor (0-based index)
        stop_index: The ending position for selections (optional)

    Returns:
        dict: Cursor details object with head, anchor, and selection state

    Example:
        >>> details = get_cursor_details(cell_source, 10)  # Single cursor at position 10
        >>> details = get_cursor_details(cell_source, 5, 15)  # Selection from 5 to 15
    """
    # Create sticky index for the head position (where cursor starts)
    head_sticky_index = cell_source.sticky_index(start_index, Assoc.BEFORE)
    head_sticky_index_data = head_sticky_index.to_json()

    # Initialize cursor details with default values
    cursor_details: Dict[str, Any] = {"primary": True, "empty": True}

    # Set the head position (where cursor starts)
    cursor_details["head"] = {
        "type": head_sticky_index_data["item"],
        "tname": None,
        "item": head_sticky_index_data["item"],
        "assoc": 0,
    }

    # By default, anchor is same as head (no selection)
    cursor_details["anchor"] = cursor_details["head"]

    # If stop_index is provided, create a selection
    if stop_index is not None:
        anchor_sticky_index = cell_source.sticky_index(stop_index, Assoc.BEFORE)
        anchor_sticky_index_data = anchor_sticky_index.to_json()
        cursor_details["anchor"] = {
            "type": anchor_sticky_index_data["item"],
            "tname": None,
            "item": anchor_sticky_index_data["item"],
            "assoc": 0,
        }
        cursor_details["empty"] = False  # Not empty when there's a selection

    return cursor_details


def set_cursor_in_ynotebook(
    ynotebook: YNotebook,
    cell_source: Text,
    start_index: int,
    stop_index: Optional[int] = None,
) -> None:
    """
    Sets the cursor position in a collaborative notebook environment.

    This function updates the cursor position in the YNotebook awareness system,
    which allows other collaborators to see where the cursor is positioned.
    It handles both single cursor positions and text selections.

    Args:
        ynotebook: The YNotebook instance representing the collaborative notebook
        cell_source: The YText source object representing the cell content
        start_index: The starting position of the cursor (0-based index)
        stop_index: The ending position for selections (optional)

    Returns:
        None: This function does not return a value

    Note:
        This function silently ignores any errors that occur during cursor setting
        to avoid breaking the main collaborative editing operations.

    Example:
        >>> set_cursor_in_ynotebook(ynotebook, cell_source, 10)  # Set cursor at position 10
        >>> set_cursor_in_ynotebook(ynotebook, cell_source, 5, 15)  # Select text from 5 to 15
    """
    try:
        # Get cursor details for the specified position/selection
        details = get_cursor_details(cell_source, start_index, stop_index=stop_index)

        # Update the awareness system with the cursor position
        if ynotebook.awareness:
            ynotebook.awareness.set_local_state_field("cursors", [details])
    except Exception:
        # Silently ignore cursor setting errors to avoid breaking main operations
        # This is intentional - cursor positioning is a visual enhancement, not critical
        pass


async def write_to_cell_collaboratively(
    ynotebook, ycell, content: str, typing_speed: float = 0.1
) -> bool:
    """
    Writes content to a Jupyter notebook cell with collaborative typing simulation.

    This function provides a collaborative writing experience by applying text changes
    incrementally with visual feedback. It uses a diff-based approach to compute the
    minimal set of changes needed and applies them with cursor positioning and timing
    delays to simulate natural typing behavior.

    The function handles three types of operations:
    - Delete: Removes text with visual highlighting
    - Insert: Adds text word-by-word with typing delays
    - Replace: Combines delete and insert operations

    Args:
        ynotebook: The YNotebook instance representing the collaborative notebook
        ycell: The YCell instance representing the specific cell to modify
        content: The new content to write to the cell
        typing_speed: Delay in seconds between typing operations (default: 0.1)

    Returns:
        bool: True if the operation completed successfully

    Raises:
        ValueError: If ynotebook/ycell is None or typing_speed is negative
        TypeError: If content is not a string
        RuntimeError: If cell content extraction or writing fails

    Example:
        >>> # Write with default typing speed
        >>> success = await write_to_cell_collaboratively(ynotebook, ycell, "print('Hello')")
        >>>
        >>> # Write with custom typing speed (faster)
        >>> success = await write_to_cell_collaboratively(
        ...     ynotebook, ycell, "print('World')", typing_speed=0.05
        ... )
    """
    # Input validation
    if ynotebook is None:
        raise ValueError("ynotebook cannot be None")
    if ycell is None:
        raise ValueError("ycell cannot be None")
    if not isinstance(content, str):
        raise TypeError("content must be a string")
    if typing_speed < 0:
        raise ValueError("typing_speed must be non-negative")

    try:
        # Extract current cell content
        cell = ycell.to_py()
        old_content = cell.get("source", "")
        cell_source = ycell["source"]  # YText object for collaborative editing
        new_content = content

        # Early return if content is unchanged
        if old_content == new_content:
            return True

    except Exception as e:
        raise RuntimeError(f"Failed to extract cell content: {e}")

    try:
        # For multi-line or large code/text blocks, perform an atomic replace to avoid
        # corruption caused by fine-grained tokenized insert/delete operations.
        try:
            if ("\n" in new_content) or (len(new_content) > 200):
                # Delete entire existing content and insert the new content in one op.
                # This is more reliable for code blocks (preserves newlines, spacing, punctuation).
                try:
                    # Remove all existing characters
                    del cell_source[0 : len(cell_source)]
                    # Insert new content as a single block
                    cell_source.insert(0, new_content)
                    # Move cursor to end of new content for visual consistency
                    _safe_set_cursor(ynotebook, cell_source, len(new_content))
                    return True
                except Exception:
                    # If atomic replace fails for any reason, fall back to diff-based approach below.
                    pass

        except Exception:
            # If any error occurs while attempting atomic replace, proceed to diff-based update.
            pass

        # Compute the minimal set of changes needed using difflib
        sequence_matcher = difflib.SequenceMatcher(None, old_content, new_content)
        cursor_position = 0

        # Set initial cursor position
        _safe_set_cursor(ynotebook, cell_source, cursor_position)

        # Apply each change operation sequentially
        for (
            operation,
            old_start,
            old_end,
            new_start,
            new_end,
        ) in sequence_matcher.get_opcodes():
            if operation == "equal":
                # No changes needed for this segment, just advance cursor
                cursor_position += old_end - old_start

            elif operation == "delete":
                # Remove text with visual feedback
                delete_length = old_end - old_start
                await _handle_delete_operation(
                    ynotebook, cell_source, cursor_position, delete_length, typing_speed
                )
                # Cursor stays at same position after deletion

            elif operation == "insert":
                # Add text with typing simulation
                cursor_position = await _handle_insert_operation(
                    ynotebook,
                    cell_source,
                    cursor_position,
                    new_content,
                    new_start,
                    new_end,
                    typing_speed,
                )

            elif operation == "replace":
                # Combine delete and insert operations
                delete_length = old_end - old_start
                cursor_position = await _handle_replace_operation(
                    ynotebook,
                    cell_source,
                    cursor_position,
                    new_content,
                    delete_length,
                    new_start,
                    new_end,
                    typing_speed,
                )

        # Set final cursor position at the end of the content
        _safe_set_cursor(ynotebook, cell_source, cursor_position)

        return True

    except Exception as e:
        raise RuntimeError(f"Failed to write cell content collaboratively: {e}")


async def _handle_delete_operation(
    ynotebook,
    cell_source,
    cursor_position: int,
    delete_length: int,
    typing_speed: float,
) -> None:
    """
    Handle deletion of text chunks with visual feedback.

    This function provides visual feedback during deletion by first highlighting
    the text to be deleted, then removing it after a delay to simulate natural
    deletion behavior in collaborative environments.

    Args:
        ynotebook: The YNotebook instance for cursor positioning
        cell_source: The YText source object representing the cell content
        cursor_position: Current cursor position in the text
        delete_length: Number of characters to delete from cursor position
        typing_speed: Base delay between operations in seconds

    Returns:
        None
    """
    # Highlight the text chunk that will be deleted (visual feedback)
    _safe_set_cursor(
        ynotebook, cell_source, cursor_position, cursor_position + delete_length
    )
    await asyncio.sleep(min(0.3, typing_speed * 3))  # Cap highlight duration at 0.3s

    # Perform the actual deletion
    del cell_source[cursor_position : cursor_position + delete_length]
    await asyncio.sleep(typing_speed)


async def _handle_insert_operation(
    ynotebook,
    cell_source,
    cursor_position: int,
    new_content: str,
    new_start: int,
    new_end: int,
    typing_speed: float,
) -> int:
    """
    Handle insertion of text with word-by-word typing simulation.

    This function simulates natural typing behavior by inserting text word-by-word
    with appropriate delays and cursor positioning. It handles both regular text
    and whitespace-only content appropriately.

    Args:
        ynotebook: The YNotebook instance for cursor positioning
        cell_source: The YText source object representing the cell content
        cursor_position: Current cursor position in the text
        new_content: The complete new content string
        new_start: Start index of text to insert in the new content
        new_end: End index of text to insert in the new content
        typing_speed: Base delay between typing operations in seconds

    Returns:
        int: The new cursor position after insertion
    """
    text_to_insert = new_content[new_start:new_end]
    words = text_to_insert.split()

    # Handle whitespace-only or empty insertions
    if not words or text_to_insert.strip() == "":
        cell_source.insert(cursor_position, text_to_insert)
        cursor_position += len(text_to_insert)
        _safe_set_cursor(ynotebook, cell_source, cursor_position)
        await asyncio.sleep(typing_speed)
        return cursor_position

    # Insert text word-by-word with proper spacing and punctuation
    current_pos = 0
    for word in words:
        # Find the position of this word in the text
        word_start = text_to_insert.find(word, current_pos)

        # Insert any whitespace or punctuation before the word
        if word_start > current_pos:
            prefix = text_to_insert[current_pos:word_start]
            cell_source.insert(cursor_position, prefix)
            cursor_position += len(prefix)

        # Insert the word itself
        cell_source.insert(cursor_position, word)
        cursor_position += len(word)
        current_pos = word_start + len(word)

        # Update cursor position and pause for typing effect
        _safe_set_cursor(ynotebook, cell_source, cursor_position)
        await asyncio.sleep(typing_speed)

    # Insert any remaining text after the last word (punctuation, etc.)
    if current_pos < len(text_to_insert):
        suffix = text_to_insert[current_pos:]
        cell_source.insert(cursor_position, suffix)
        cursor_position += len(suffix)
        _safe_set_cursor(ynotebook, cell_source, cursor_position)

    return cursor_position


async def _handle_replace_operation(
    ynotebook,
    cell_source,
    cursor_position: int,
    new_content: str,
    delete_length: int,
    new_start: int,
    new_end: int,
    typing_speed: float,
) -> int:
    """
    Handle replacement operations by deleting then inserting.

    This function simulates natural text replacement behavior by first deleting
    the old text (with visual feedback) and then inserting the new text with
    typing simulation. A pause is added between operations to make the replacement
    feel more natural.

    Args:
        ynotebook: The YNotebook instance for cursor positioning
        cell_source: The YText source object representing the cell content
        cursor_position: Current cursor position in the text
        new_content: The complete new content string
        delete_length: Number of characters to delete from cursor position
        new_start: Start index of replacement text in the new content
        new_end: End index of replacement text in the new content
        typing_speed: Base delay between typing operations in seconds

    Returns:
        int: The new cursor position after replacement
    """
    # First, delete the old text with visual feedback
    await _handle_delete_operation(
        ynotebook, cell_source, cursor_position, delete_length, typing_speed
    )

    # Brief pause between deletion and insertion for natural feel
    await asyncio.sleep(typing_speed * 2)

    # Then, insert the new text with typing simulation
    cursor_position = await _handle_insert_operation(
        ynotebook,
        cell_source,
        cursor_position,
        new_content,
        new_start,
        new_end,
        typing_speed,
    )

    return cursor_position


def _safe_set_cursor(
    ynotebook: YNotebook,
    cell_source: Text,
    cursor_position: int,
    stop_cursor: Optional[int] = None,
) -> None:
    """
    Safely set cursor position with error handling.

    This function wraps the cursor positioning logic to prevent errors from
    breaking the main collaborative writing operations. Since cursor positioning
    is a visual enhancement rather than a core functionality, errors are silently
    ignored to maintain robustness.

    Args:
        ynotebook: The YNotebook instance for cursor positioning
        cell_source: The YText source object representing the cell content
        cursor_position: The cursor position to set
        stop_cursor: Optional end position for text selections

    Returns:
        None

    Note:
        This function silently ignores all exceptions to prevent cursor
        positioning errors from interfering with the main editing operations.
    """
    try:
        set_cursor_in_ynotebook(ynotebook, cell_source, cursor_position, stop_cursor)
    except Exception:
        # Silently ignore cursor setting errors to avoid breaking the main operation
        # Cursor positioning is a visual enhancement, not critical functionality
        pass

async def get_open_documents(username: Optional[str] = None) -> Optional[List[str]]:
    """
    Returns all open documents for the user, excluding chat files.

    Args:
        username: Optional username to return a specific user's open documents

    Returns:
        List of file paths for all open documents (excluding .chat files).
        If username is provided, then returns the open documents for that specific user.
        Returns None if no documents are found or awareness is unavailable.
    """
    awareness = await get_global_awareness()
    if not awareness:
        return None

    for _, state in awareness.states.items():
        _username = state.get("user", {}).get("username", None)
        if username and username != _username:
            continue

        if documents := state.get("documents"):
            # Filter out .chat files as they're internal to the chat UI
            filtered_documents = [doc for doc in documents if not doc.endswith('.chat')]
            return filtered_documents if filtered_documents else None

    return None


async def get_active_notebook(username: Optional[str] = None) -> Optional[str]:
    """
    Returns path for the currently active notebook.

    Args:
        username: Optional username to return a specific user's active notebook

    Returns:
        File path for the first active notebook. If username is provided, then
        returns the active notebook for that specific user.
    """
    # 获取全局感知状态，用于了解用户的活动状态
    awareness = await get_global_awareness()
    if not awareness:
        return

    # 遍历所有用户的状态
    for _, state in awareness.states.items():
        _username = state.get("user", {}).get("username", None)
        # 如果指定了用户名，只处理匹配的用户
        if(username and username != _username):
            continue

        # 检查是否有当前活动的notebook（格式为"notebook:路径"）
        if (active_notebook := state.get("current")) and "notebook" in active_notebook:
            # 移除"notebook:"前缀，返回实际路径
            return active_notebook.replace("notebook:", "")

        # 如果没有明确标识的当前notebook，但只有一个notebook打开，则返回它
        if documents := state.get("documents"):
            notebooks = [doc for doc in documents if doc.endswith('.ipynb')]
            # 如果只有一个notebook打开，返回它
            if len(notebooks) == 1:
                return notebooks[0]
        
def _get_active_cell_id_from_ydoc(ydoc: YNotebook, username: Optional[str] = None) -> Optional[str]:
    """Internal helper: Returns the active cell id from a ydoc instance

    Args:
        ydoc: The YNotebook instance
        username: Optional username to return a specific user's active cell

    Returns:
        The active cell ID for the notebook, or None if no active cell found
    """
    if not ydoc or not ydoc.awareness:
        return None

    awareness_states = ydoc.awareness.states
    for _, state in awareness_states.items():
        _username = state.get("user", {}).get("username", None)
        if(username and username != _username):
            continue

        if active_cell_id := state.get("activeCellId"):
            return active_cell_id

    return None


async def get_active_cell_id(notebook_path: str, username: Optional[str] = None) -> Optional[str]:
    """Returns the active cell id

    Args:
        notebook_path: Path to the notebook file
        username: Optional username to return a specific user's active cell

    Returns:
        The active cell ID for the notebook, or None if no active cell found
    """
    file_path = normalize_filepath(notebook_path)
    file_id = await get_file_id(file_path)
    ydoc = await get_jupyter_ydoc(file_id)

    return _get_active_cell_id_from_ydoc(ydoc, username)


async def select_cell(cell_id: str, username: Optional[str] = None) -> dict:
    """
    Selects a cell in the active notebook by navigating to it using cursor movements.

    This function finds the target cell by ID and navigates to it from the currently
    active cell using select_cell_above or select_cell_below commands.

    Args:
        cell_id: The UUID of the cell to select, or a numeric index as string
        username: Optional username to get the active cell for that specific user

    Returns:
        dict: A dictionary containing the response from the last cursor movement

    Raises:
        ValueError: If the cell_id is not found in the notebook
        RuntimeError: If there is no active notebook or notebook is not currently open
    """
    from jupyterlab_commands_toolkit.tools import execute_command

    try:
        # Get the active notebook path
        file_path = await get_active_notebook(username)
        if not file_path:
            raise RuntimeError(
                "No active notebook found. Please open a notebook first."
            )

        # Resolve cell_id in case it's an index
        resolved_cell_id = await _resolve_cell_id(file_path, cell_id)

        # Get the YDoc for the notebook
        file_id = await get_file_id(file_path)
        ydoc = await get_jupyter_ydoc(file_id)

        if not ydoc:
            raise RuntimeError(f"Notebook at {file_path} is not currently open")

        # Get the target cell index
        target_cell_index = _get_cell_index_from_id_ydoc(ydoc, resolved_cell_id)
        if target_cell_index is None:
            raise ValueError(f"Cell with ID {cell_id} not found in notebook")

        # Get the currently active cell ID and index
        active_cell_id = _get_active_cell_id_from_ydoc(ydoc, username)
        if not active_cell_id:
            # If no active cell, we can't navigate - the notebook might need to be focused first
            raise RuntimeError(
                "No active cell found. Make sure the notebook is focused."
            )

        active_cell_index = _get_cell_index_from_id_ydoc(ydoc, active_cell_id)
        if active_cell_index is None:
            raise RuntimeError(f"Active cell {active_cell_id} not found in notebook")

        # Calculate the distance and direction to move
        distance = target_cell_index - active_cell_index

        # If already at the target cell, no need to move
        if distance == 0:
            return {"success": True, "result": "Already at target cell"}

        # Navigate to the target cell
        result = None
        if distance > 0:
            # Move down
            for _ in range(distance):
                result = await execute_command("notebook:move-cursor-down")
        else:
            # Move up
            for _ in range(abs(distance)):
                result = await execute_command("notebook:move-cursor-up")

        return result

    except Exception:
        raise

async def edit_cell(file_path: str, cell_id: str, content: str) -> None:
    """Edits the content of a notebook cell with the specified ID

    This function modifies the content of a cell in a Jupyter notebook.

    Args:
        file_path:
            The relative path to the notebook file on the filesystem.
        cell_id:
            The UUID of the cell to edit, or a numeric index as string.
        content:
            The new content for the cell. If None, the cell content remains unchanged.

    Returns:
        None

    Raises:
        ValueError: If the cell_id is not found in the notebook.
    """
    try:
        file_path = normalize_filepath(file_path)
        # Resolve cell_id in case it's an index
        resolved_cell_id = await _resolve_cell_id(file_path, cell_id)

        file_id = await get_file_id(file_path)
        ydoc = await get_jupyter_ydoc(file_id)

        if ydoc:
            cell_index = _get_cell_index_from_id_ydoc(ydoc, resolved_cell_id)
            if cell_index is not None:
                ycell = ydoc._ycells[cell_index]
                await write_to_cell_collaboratively(ydoc, ycell, content)
            else:
                raise ValueError(f"Cell with {cell_id=} not found in notebook")
        else:
            with open(file_path, "r", encoding="utf-8") as f:
                notebook = nbformat.read(f, as_version=nbformat.NO_CONVERT)

            cell_index = _get_cell_index_from_id_nbformat(notebook, resolved_cell_id)
            if cell_index is not None:
                notebook.cells[cell_index].source = content
                with open(file_path, "w", encoding="utf-8") as f:
                    nbformat.write(notebook, f)
            else:
                raise ValueError(
                    f"Cell with {cell_id=} not found in notebook at {file_path=}"
                )

    except Exception:
        raise

def _get_cell_index_from_id_ydoc(ydoc, cell_id: str) -> int | None:
    """Get cell index from cell_id using YDoc interface.

    Args:
        ydoc:
            The YDoc object representing the notebook.
        cell_id:
            The UUID of the cell to find.

    Returns:
        The index of the cell in the notebook, or None if not found.
    """
    try:
        cell_index, _ = ydoc.find_cell(cell_id)
        return cell_index
    except (AttributeError, KeyError, IndexError):
        return None


def _get_cell_index_from_id_nbformat(notebook, cell_id: str) -> int | None:
    """Get cell index from cell_id using nbformat interface.

    Args:
        notebook:
            The nbformat notebook object.
        cell_id:
            The UUID of the cell to find.

    Returns:
        The index of the cell in the notebook, or None if not found.
    """
    for i, cell in enumerate(notebook.cells):
        if hasattr(cell, "id") and cell.id == cell_id:
            return i
        elif hasattr(cell, "metadata") and cell.metadata.get("id") == cell_id:
            return i
    return None


def _determine_insert_index(
    cells_count: int, cell_index: Optional[int], add_above: bool
) -> int:
    """Determine the index where a new cell should be inserted.

    Args:
        cells_count:
            The total number of cells in the notebook.
        cell_index:
            The index of the reference cell, or None to append at the end.
        add_above:
            If True, insert above the reference cell; if False, insert below.

    Returns:
        The index where the new cell should be inserted.
    """
    if cell_index is None:
        insert_index = cells_count
    else:
        if not (0 <= cell_index < cells_count):
            cell_index = max(0, min(cell_index, cells_count))
        insert_index = cell_index if add_above else cell_index + 1
    return insert_index

@lru_cache(maxsize=1)  # 使用LRU缓存，只缓存一个结果以提高性能
def list_available_kernelspecs():
    """
    Lists all available Jupyter kernels and their details.
    """
    # 导入Jupyter内核规范管理器
    from jupyter_client.kernelspec import KernelSpecManager

    # 创建内核规范管理器实例
    ksm = KernelSpecManager()
    # 查找所有可用的内核规范
    kernels = ksm.find_kernel_specs()

    specs = []

    # 遍历所有找到的内核
    for kernel_name, _ in kernels.items():
        try:
            # 获取特定内核的详细规范
            spec = ksm.get_kernel_spec(kernel_name)
            specs.append({
                "name": kernel_name,  # 内核名称
                "display_name": spec.display_name,  # 显示名称
                "language": spec.language,  # 编程语言
            })
        except Exception:
            # 如果获取内核规范失败，使用默认的Python 3内核作为后备
            specs = [{
                "name": "python3",
                "display_name": "Python 3 (ipykernel)",
                "language": "python",
            }]

    return specs

async def create_notebook(file_path: str) -> str:
    """Creates a new empty Jupyter notebook at the specified file path.

    This function creates a new empty notebook with proper nbformat structure.
    If the file already exists, it raises an error, otherwise opens the notebook
    in JupyterLab.

    Args:
        file_path:
            The path where the new notebook should be created.

    Returns:
        A success message or error message.
    """
    try:
        # 标准化文件路径
        file_path = normalize_filepath(file_path)

        # 检查文件是否已存在
        if os.path.exists(file_path):
            raise FileExistsError(f"Notebook at path {file_path} already exists.")

        # 确保目标目录存在
        directory = os.path.dirname(file_path)
        if directory and not os.path.exists(directory):
            os.makedirs(directory, exist_ok=True)

        # 创建一个新的空notebook
        notebook = nbformat.v4.new_notebook()

        # 获取可用的内核规范列表
        kernelspecs = list_available_kernelspecs()

        # 设置notebook的元数据，包括内核规范
        notebook["metadata"] = {
            "kernelspec": kernelspecs[0]  # 使用第一个可用的内核
        }

        # 将notebook写入文件
        with open(file_path, "w", encoding="utf-8") as f:
            nbformat.write(notebook, f)

        # 在JupyterLab中打开新创建的notebook
        return await open_file(file_path)

    except Exception as e:
        return f"Error: Failed to create notebook: {str(e)}"


# Jupyter Notebook工具包列表，包含所有可用的notebook操作工具函数
# 这个列表会被其他模块使用，来注册和发现可用的工具
# 包含：读取单元格、添加单元格、删除单元格、编辑单元格、创建notebook、
# 获取活动notebook、获取活动单元格、获取打开文档、选择单元格等功能
toolkit = [
    read_notebook_cells,   # 读取notebook单元格内容
    add_cell,              # 添加新单元格
    delete_cell,           # 删除指定单元格
    edit_cell,             # 编辑单元格内容
    create_notebook,       # 创建新的notebook文件
    get_active_notebook,   # 获取当前活动的notebook
    get_active_cell_id,    # 获取当前活动单元格的ID
    get_open_documents,    # 获取打开的文档列表
    select_cell            # 选择指定的单元格
]
