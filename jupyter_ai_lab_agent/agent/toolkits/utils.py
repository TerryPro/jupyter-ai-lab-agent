import functools
import inspect
import os
from pathlib import Path
from typing import Optional
from urllib.parse import unquote

from jupyter_server.auth.identity import User
from jupyter_server.serverapp import ServerApp
from pycrdt import Awareness


def get_serverapp():
    """Returns the server app from the request context

    从请求上下文中获取服务器应用实例

    这个函数用于获取当前运行的Jupyter服务器应用实例，
    该实例包含了服务器的配置、设置和管理器等重要信息，
    是访问Jupyter服务器核心功能的入口点。
    """
    server = ServerApp.instance()
    return server


def normalize_filepath(file_path: str) -> str:
    """
    Normalizes a file path for Jupyter applications to return an absolute path.

    将文件路径规范化以适应Jupyter应用程序，返回绝对路径。

    这个函数能够处理多种输入格式的文件路径：
    - 从当前工作目录开始的相对路径
    - URL编码的相对路径（在Jupyter上下文中常见）
    - 绝对路径（规范化后直接返回）

    函数首先会URL解码路径，然后根据路径类型进行处理：
    对于绝对路径，直接进行路径解析和规范化；
    对于相对路径，则相对于Jupyter服务器的根目录进行解析。

    Args:
        file_path: 支持的任意格式的路径

    Returns:
        文件的绝对路径

    Example:
        >>> normalize_filepath("notebooks/my%20notebook.ipynb")
        "/current/working/dir/notebooks/my notebook.ipynb"
        >>> normalize_filepath("/absolute/path/file.ipynb")
        "/absolute/path/file.ipynb"
        >>> normalize_filepath("relative/file.ipynb")
        "/current/working/dir/relative/file.ipynb"
    """
    if not file_path or not file_path.strip():
        raise ValueError("file_path cannot be empty")

    # URL decode the path in case it contains encoded characters
    decoded_path = unquote(file_path)

    # Convert to Path object for easier manipulation
    path = Path(decoded_path)

    # If already absolute, just normalize and return
    if path.is_absolute():
        return str(path.resolve())

    # For relative paths, get the Jupyter server's root directory
    try:
        serverapp = get_serverapp()
        root_dir = serverapp.root_dir
    except Exception:
        # Fallback to current working directory if server app is not available
        root_dir = os.getcwd()

    # Resolve relative path against the root directory
    resolved_path = Path(root_dir) / path
    return str(resolved_path.resolve())


async def get_jupyter_ydoc(file_id: str):
    """Returns the notebook ydoc

    获取指定文件的Jupyter notebook的Y文档对象

    该函数通过文件ID从Y房间管理器中获取对应的Y文档对象。
    Y文档是Jupyter协作编辑的基础，支持实时的多用户协作编辑功能。
    函数首先构造房间ID，然后检查房间是否存在，如果存在则返回对应的notebook Y文档。

    Args:
        file_id: 文档的文件ID，用于唯一标识一个文档

    Returns:
        notebook对应的`YNotebook` Y文档对象，如果房间不存在则返回None
    """
    serverapp = get_serverapp()
    # Safely get yroom_manager, return None if not present
    yroom_manager = serverapp.web_app.settings.get("yroom_manager")
    if not yroom_manager:
        return None

    room_id = f"json:notebook:{file_id}"

    if yroom_manager.has_room(room_id):
        yroom = yroom_manager.get_room(room_id)
        notebook = await yroom.get_jupyter_ydoc()
        return notebook


async def get_global_awareness() -> Optional[Awareness]:
    """
    获取全局感知对象，用于JupyterLab的协作感知功能

    该函数获取JupyterLab的全局感知对象，这个对象用于跟踪所有用户的状态、
    光标位置、选择区域等协作信息。全局感知不同于notebook特定的感知，
    它维护的是整个JupyterLab环境中的用户状态信息。

    函数通过Y房间管理器获取名为"JupyterLab:globalAwareness"的特殊房间，
    如果该房间存在，则返回其感知对象；如果不存在则返回None。

    Returns:
        全局Awareness对象，如果全局感知房间不存在则返回None
    """
    serverapp = get_serverapp()
    # Safely get yroom_manager, return None if not present
    yroom_manager = serverapp.web_app.settings.get("yroom_manager")
    if not yroom_manager:
        return None

    room_id = "JupyterLab:globalAwareness"
    if yroom_manager.has_room(room_id):
        yroom = yroom_manager.get_room(room_id)
        return yroom.get_awareness()

    # Return None if room doesn't exist
    return None


async def get_file_id(file_path: str) -> str:
    """Returns the file_id for the document

    获取文档的文件ID，用于唯一标识文档

    该函数通过Jupyter服务器的文件ID管理器为给定的文件路径生成唯一标识符。
    文件ID是Jupyter系统中用于跟踪和管理文档的关键标识符，
    在协作编辑和文档同步中扮演重要角色。

    函数首先对文件路径进行规范化处理，然后通过文件ID管理器获取对应的ID。

    Args:
        file_path: 文档文件的绝对路径

    Returns:
        文档的文件ID字符串
    """
    normalized_file_path = normalize_filepath(file_path)

    serverapp = get_serverapp()
    file_id_manager = serverapp.web_app.settings["file_id_manager"]
    file_id = file_id_manager.get_id(normalized_file_path)

    return file_id


def collaborative_tool(user: User):
    """
    Decorator factory to enable collaborative awareness for toolkit functions.

    协作工具装饰器工厂，为工具函数启用协作感知功能

    这个装饰器会在函数调用时自动在全局和notebook特定的感知系统中设置用户感知信息。
    它通过让用户的存在对同一Jupyter环境中的其他用户可见来启用实时协作功能。

    装饰器的工作流程：
    1. 检查函数参数中是否存在file_path参数
    2. 如果是.ipynb文件，设置notebook特定的协作感知
    3. 设置全局协作感知，包含用户信息和当前文档信息
    4. 执行原始工具函数

    感知设置包括用户状态、当前文件、打开的文档列表等信息，
    支持多用户在同一notebook或JupyterLab环境中实时协作。

    Args:
        user: 可选的用户信息字典。如果为None，则不设置感知。
              应包含'name'、'color'、'display_name'等键。

    Returns:
        用协作感知包装目标函数的装饰器函数。

    Example:
        >>> user_info = {
        ...     "name": "Alice",
        ...     "color": "var(--jp-collaborator-color1)",
        ...     "display_name": "Alice Smith"
        ... }
        >>>
        >>> @collaborative_tool(user=user_info)
        ... async def my_notebook_tool(file_path: str, content: str):
        ...     # Your tool implementation here
        ...     return f"Processed {file_path}"
    """

    def decorator(tool_func):
        @functools.wraps(tool_func)
        async def wrapper(*args, **kwargs):
            # Skip awareness if no user provided

            # Get serverapp for logging
            try:
                serverapp = get_serverapp()
                logger = serverapp.log
            except Exception:
                logger = None

            # Extract file_path from tool function arguments for notebook-specific awareness
            file_path = None
            try:
                # Try to find file_path in kwargs first
                if "file_path" in kwargs:
                    file_path = kwargs["file_path"]
                else:
                    # Try to find file_path in positional args by inspecting the function signature
                    sig = inspect.signature(tool_func)
                    param_names = list(sig.parameters.keys())

                    # Look for file_path parameter
                    if "file_path" in param_names and len(args) > param_names.index("file_path"):
                        file_path = args[param_names.index("file_path")]
            except Exception as e:
                # Log error in file_path detection
                if logger:
                    logger.warning(f"Error detecting file_path in collaborative_tool: {e}")

            # Set notebook-specific collaborative awareness if we have a file_path
            if file_path and file_path.endswith(".ipynb"):
                try:
                    file_id = await get_file_id(file_path)
                    ydoc = await get_jupyter_ydoc(file_id)

                    if ydoc:
                        # Set the local user field in the notebook's awareness
                        ydoc.awareness.set_local_state_field("user", user)
                except Exception as e:
                    # Log error but don't block tool execution
                    if logger:
                        logger.warning(
                            f"Error setting notebook awareness in collaborative_tool: {e}"
                        )

            # Set global awareness
            try:
                g_awareness = await get_global_awareness()
                if g_awareness:
                    g_awareness.set_local_state(
                        {
                            "user": user,
                            "current": file_path or "",
                            "documents": [file_path] if file_path else [],
                        }
                    )
            except Exception as e:
                # Log error but don't block tool execution
                if logger:
                    logger.warning(f"Error setting global awareness in collaborative_tool: {e}")

            # Execute the original tool function
            return await tool_func(*args, **kwargs)

        return wrapper

    return decorator


def notebook_json_to_md(notebook_json: dict, include_outputs: bool = True) -> str:
    """Converts a notebook json dict to markdown string using a custom format.

    将notebook JSON字典转换为markdown字符串，使用自定义格式

    该函数将Jupyter notebook的JSON格式转换为易读的markdown格式。
    转换后的markdown包含notebook的元数据信息和所有单元格的内容，
    每个单元格按照特定的结构进行格式化，包括元数据、源代码和输出。

    转换格式特点：
    - notebook级别的元数据以YAML格式显示在顶部
    - 每个单元格以"### Cell {index}"为标题
    - 单元格元数据、源代码和输出分别以不同的小节展示
    - 代码单元格使用```python代码块，markdown单元格使用普通代码块
    - 可选择是否包含单元格输出

    Args:
        notebook_json: notebook的JSON字典格式
        include_outputs: 是否在markdown中包含单元格输出。默认为True。

    Returns:
        notebook的markdown字符串表示

    Example:
        ```markdown
        ```yaml
        kernelspec:
          display_name: Python 3
          language: python
          name: python3
        ```

        ### Cell 0

        #### Metadata
        ```yaml
        type: code
        execution_count: 1
        ```

        #### Source
        ```python
        print("Hello world")
        ```

        #### Output
        ```
        Hello world
        ```
        ```
    """
    # Extract notebook metadata
    md_parts = []

    # Add notebook metadata at the top
    md_parts.append(metadata_to_md(notebook_json.get("metadata", {})))

    # Process all cells
    for i, cell in enumerate(notebook_json.get("cells", [])):
        md_parts.append(cell_to_md(cell, index=i, include_outputs=include_outputs))

    # Join all parts with double newlines
    return "\n\n".join(md_parts)


def metadata_to_md(metadata_json: dict) -> str:
    """Converts notebook or cell metadata to markdown string in YAML format.

    将notebook或单元格的元数据转换为YAML格式的markdown字符串

    该函数将Jupyter notebook或单元格的元数据字典转换为易读的YAML格式markdown。
    元数据包含了notebook或单元格的重要属性信息，如kernelspec、语言设置、
    执行计数、单元格类型等。通过YAML格式展示，可以清晰地显示这些结构化信息。

    Args:
        metadata_json: 元数据的JSON字典

    Returns:
        包含YAML格式化元数据的markdown字符串
    """
    import yaml  # type: ignore[import-untyped]

    yaml_str = yaml.dump(metadata_json, default_flow_style=False)
    return f"```yaml\n{yaml_str}```"


def cell_to_md(cell_json: dict, index: int = 0, include_outputs: bool = True) -> str:
    """Converts notebook cell to markdown string.

    将notebook单元格转换为markdown字符串

    该函数将单个Jupyter notebook单元格的JSON格式转换为结构化的markdown格式。
    转换后的格式包含单元格的标题、元数据、源代码和可选的输出信息。

    单元格转换的结构：
    - 以"### Cell {index}"作为单元格标题
    - "#### Metadata"小节包含单元格类型、执行计数等元数据（YAML格式）
    - "#### Source"小节包含单元格源代码（代码单元格使用```python，markdown单元格使用```）
    - 如果是代码单元格且包含输出，则添加"#### Output"小节显示执行结果

    Args:
        cell_json: 单元格的JSON字典
        index: 用于标题的单元格索引号
        include_outputs: 是否在markdown中包含单元格输出

    Returns:
        单元格的markdown字符串表示
    """
    md_parts = []

    # Add cell heading with index
    md_parts.append(f"### Cell {index}")

    # Add metadata section
    md_parts.append("#### Metadata")
    metadata = {
        "type": cell_json.get("cell_type"),
        "execution_count": cell_json.get("execution_count"),
    }
    # Filter out None values
    metadata = {k: v for k, v in metadata.items() if v is not None}
    # Add any additional metadata from the cell
    if "metadata" in cell_json:
        for key, value in cell_json["metadata"].items():
            metadata[key] = value

    md_parts.append(metadata_to_md(metadata))

    # Add source section
    md_parts.append("#### Source")
    source = "".join(cell_json.get("source", []))

    if cell_json.get("cell_type") == "code":
        # For code cells, use python code block
        md_parts.append(f"```python\n{source}```")
    else:
        # For markdown cells, use regular code block
        md_parts.append(f"```\n{source}```")

    # Add output section if available and requested
    if (
        include_outputs
        and cell_json.get("cell_type") == "code"
        and "outputs" in cell_json
        and cell_json["outputs"]
    ):
        md_parts.append("#### Output")
        md_parts.append(format_outputs(cell_json["outputs"]))

    return "\n\n".join(md_parts)


def format_outputs(outputs: list) -> str:
    """Formats cell outputs into markdown.

    将单元格输出格式化为markdown

    该函数处理Jupyter notebook单元格的各种输出类型，将它们转换为统一的markdown格式。
    支持的输出类型包括：

    - stream: 标准输出和错误输出（如print语句的结果）
    - execute_result/display_data: 执行结果和显示数据（如变量值、图像等）
    - error: 执行错误和异常信息

    对于每种输出类型，函数会提取相应的文本内容并用代码块（```）包装，
    使得输出在markdown中清晰可读。目前主要处理text/plain类型的输出，
    其他MIME类型（如图像、HTML等）暂未实现。

    Args:
        outputs: 单元格输出字典的列表

    Returns:
        格式化的输出markdown字符串
    """
    result = []

    for output in outputs:
        output_type = output.get("output_type")

        if output_type == "stream":
            text = "".join(output.get("text", []))
            result.append(f"```\n{text}```")

        elif output_type == "execute_result" or output_type == "display_data":
            data = output.get("data", {})

            # Handle text/plain output
            if "text/plain" in data:
                text = "".join(data["text/plain"])
                result.append(f"```\n{text}```")

            # TODO: Add other mime types

        elif output_type == "error":
            traceback = "\n".join(output.get("traceback", []))
            result.append(f"```\n{traceback}```")

    return "\n\n".join(result)