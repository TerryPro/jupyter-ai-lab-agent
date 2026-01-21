"""Tools that provide file system functionality"""

import asyncio
import fnmatch
import glob as glob_module
import os
from typing import List, Optional

from .utils import normalize_filepath


def read(file_path: str, offset: Optional[int] = None, limit: Optional[int] = None) -> str:
    """Reads a file from the local filesystem

    Args:
        file_path: The absolute path to the file to read
        offset: The line number to start reading from (optional)
        limit: The number of lines to read (optional)

    Returns:
        The contents of the file, potentially with line numbers
    """
    try:
        # 标准化文件路径，确保路径格式正确
        file_path = normalize_filepath(file_path)

        # 检查文件是否存在
        if not os.path.exists(file_path):
            return f"Error: File not found: {file_path}"

        # 检查路径是否指向文件而非目录
        if not os.path.isfile(file_path):
            return f"Error: Not a file: {file_path}"

        # 调用辅助函数读取文件内容
        content = _read_file_content(file_path, offset, limit)
        return content
    except Exception as e:
        # 捕获所有异常并返回错误信息字符串
        return f"Error: Failed to read file: {str(e)}"


def _read_file_content(
    file_path: str, offset: Optional[int] = None, limit: Optional[int] = None
) -> str:
    """Helper function to read file content in a separate thread"""
    # 以只读模式打开文件，使用UTF-8编码
    with open(file_path, "r", encoding="utf-8") as f:
        # 如果指定了偏移量，则跳过前面的行
        if offset is not None:
            # 循环跳过offset指定的行数
            for _ in range(offset):
                line = f.readline()
                # 如果读到文件末尾则停止
                if not line:
                    break

        # 读取指定行数或全部内容
        if limit is not None:
            # 读取指定数量的行
            lines = [f.readline() for _ in range(limit)]
            # 过滤掉可能的空行（到达文件末尾时）
            lines = [line for line in lines if line]
        else:
            # 读取所有剩余行
            lines = f.readlines()

        # 为每行添加行号（从offset+1开始编号）
        start_line = (offset or 0) + 1
        numbered_lines = [f"{i}→{line}" for i, line in enumerate(lines, start=start_line)]

        # 将所有行连接成单个字符串返回
        return "".join(numbered_lines)


def write(file_path: str, content: str) -> str:
    """Writes content to a file on the local filesystem

    Args:
        file_path:
            The absolute path to the file to write
        content:
            The content to write to the file

    Returns:
        A success message or error message
    """
    try:
        # 标准化文件路径
        file_path = normalize_filepath(file_path)

        # 确保目标目录存在，如果不存在则创建
        directory = os.path.dirname(file_path)
        if directory and not os.path.exists(directory):
            os.makedirs(directory)  # 递归创建目录

        # 调用辅助函数写入文件内容
        _write_file_content(file_path, content)
        return f"File written successfully at: {file_path}"
    except Exception as e:
        # 捕获异常并返回错误信息
        return f"Error: Failed to write file: {str(e)}"


def _write_file_content(file_path: str, content: str) -> None:
    """辅助函数：在单独的线程中写入文件内容

    以写入模式打开文件，使用UTF-8编码。
    如果文件已存在会被覆盖。
    """
    # 以写入模式打开文件，使用UTF-8编码
    # 如果文件存在会被覆盖，如果不存在则创建
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)


def edit(file_path: str, old_string: str, new_string: str, replace_all: bool = False) -> str:
    """Performs string replacement in a file

    Args:
        file_path:
            The absolute path to the file to modify
        old_string:
            The text to replace
        new_string:
            The text to replace it with
        replace_all:
            Replace all occurrences of old_string (default False)

    Returns:
        A success message or error message
    """
    try:
        # 标准化文件路径
        file_path = normalize_filepath(file_path)

        # 检查文件是否存在
        if not os.path.exists(file_path):
            return f"Error: File not found: {file_path}"

        # 检查是否为文件而非目录
        if not os.path.isfile(file_path):
            return f"Error: Not a file: {file_path}"

        # 读取文件内容
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()

        # 检查要替换的字符串是否存在于文件中
        if old_string not in content:
            return "Error: String to replace not found in file"

        # 执行替换操作
        if replace_all:
            # 替换所有匹配项
            new_content = content.replace(old_string, new_string)
        else:
            # 只替换第一个匹配项
            new_content = content.replace(old_string, new_string, 1)

        # 检查是否真的发生了变化（防止旧字符串和新字符串相同的情况）
        if new_content == content:
            return "Error: No changes made. Old string and new string might be identical"

        # 将更新后的内容写回文件
        _write_file_content(file_path, new_content)

        return f"File {file_path} has been updated successfully"
    except Exception as e:
        # 捕获异常并返回错误信息
        return f"Error: Failed to edit file: {str(e)}"


async def search_and_replace(
    file_path: str, pattern: str, replacement: str, replace_all: bool = False
) -> str:
    """Performs pattern search and replace in a file.

    Args:
        file_path:
            The absolute path to the file to modify
        pattern:
            The pattern to search for (supports sed syntax)
        replacement:
            The replacement text
        replace_all:
            Replace all occurrences of pattern (default False)

    Returns:
        A success message or error message
    """
    try:
        # 标准化文件路径
        file_path = normalize_filepath(file_path)

        # 检查文件是否存在
        if not os.path.exists(file_path):
            return f"Error: File not found: {file_path}"

        # 检查是否为文件而非目录
        if not os.path.isfile(file_path):
            return f"Error: Not a file: {file_path}"

        # 构建sed命令
        sed_cmd = ["sed"]

        # -i选项用于原地编辑（macOS需要空字符串作为扩展名）
        if os.name == "posix" and "darwin" in os.uname().sysname.lower():
            # macOS的sed需要提供备份文件扩展名，即使是空字符串
            sed_cmd.extend(["-i", ""])
        else:
            # Linux和其他系统的sed直接使用-i
            sed_cmd.append("-i")

        # 添加搜索和替换表达式
        expression = f"s/{pattern}/{replacement}/"
        if replace_all:
            # 添加g标志替换所有匹配项
            expression += "g"

        sed_cmd.extend([expression, file_path])

        # 异步运行sed命令
        proc = await asyncio.create_subprocess_exec(
            *sed_cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE
        )

        # 等待命令完成并获取结果
        _, stderr = await proc.communicate()

        # 检查命令执行结果
        if proc.returncode != 0:
            if stderr:
                error = stderr.decode("utf-8")
                return f"Error: sed command failed: {error}"
            return f"Error: sed command failed with return code {proc.returncode}"

        return f"File {file_path} has been updated successfully"
    except Exception as e:
        # 捕获异常并返回错误信息
        return f"Error: Failed to search and edit file: {str(e)}"


async def glob(pattern: str, path: Optional[str] = None) -> str:
    """Searches for files that matches the glob pattern

    Args:
        pattern:
            The glob pattern to match files against
        path:
            The directory to search in (optional, defaults to current directory)

    Returns:
        A list of matching file paths sorted by modification time
    """
    try:
        # 确定搜索路径，如果未提供则使用当前工作目录
        search_path = normalize_filepath(path) if path else os.getcwd()

        # 检查搜索路径是否存在
        if not os.path.exists(search_path):
            return f"Error: Path not found: {search_path}"

        # 使用asyncio.to_thread在单独线程中运行glob搜索，避免阻塞事件循环
        matching_files = await asyncio.to_thread(_glob_search, search_path, pattern)

        # 如果没有找到匹配的文件，返回提示信息
        if not matching_files:
            return "No matching files found"

        # 按修改时间排序（最新的排在前面）
        matching_files.sort(key=lambda f: os.path.getmtime(f), reverse=True)
        # 转换为字符串列表
        matching_files = [str(f) for f in matching_files]

        # 用换行符连接所有路径
        return "\n".join(matching_files)
    except Exception as e:
        # 捕获异常并返回错误信息
        return f"Error: Failed to perform glob search: {str(e)}"


def _glob_search(search_path: str, pattern: str) -> List[str]:
    """辅助函数：在单独的线程中执行glob搜索

    构建完整的搜索模式并执行递归glob搜索。
    """
    # 构建完整的搜索模式
    if not search_path.endswith(os.sep) and not pattern.startswith(os.sep):
        # 如果搜索路径不以分隔符结尾且模式不以分隔符开头，使用os.path.join连接
        full_pattern = os.path.join(search_path, pattern)
    else:
        # 否则直接拼接路径和模式
        full_pattern = search_path + pattern

    # 使用glob.glob进行实际的搜索，支持递归搜索
    return glob_module.glob(full_pattern, recursive=True)


async def grep(
    pattern: str, include: Optional[str] = None, path: Optional[str] = None
) -> List[str]:
    """Fast content search using regular expressions

    Args:
        pattern:
            The regular expression pattern to search for in file contents
        include:
            File pattern to include in the search (e.g. "*.js", "*.{ts,tsx}") (optional)
        path:
            The directory to search in (optional, defaults to current directory)

    Returns:
        A list of file paths with at least one match
    """
    try:
        # 确定搜索路径
        search_path = normalize_filepath(path) if path else os.getcwd()

        # 检查搜索路径是否存在
        if not os.path.exists(search_path):
            return [f"Error: Path not found: {search_path}"]

        # 准备运行grep命令的参数
        # -l: 只显示文件名，不显示匹配行
        # --include: 指定要包含的文件模式
        # -r: 递归搜索
        command_args = ["grep", "-l", "--include", include or "*", "-r", pattern, search_path]

        # 异步运行grep命令
        proc = await asyncio.create_subprocess_exec(
            *command_args, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE
        )

        # 等待命令完成并获取输出
        stdout, stderr = await proc.communicate()

        # 检查命令执行结果
        # 注意：grep返回码1表示没有找到匹配，这不是错误
        if (
            proc.returncode != 0 and proc.returncode != 1
        ):  # 1表示没有匹配，这不是错误
            if stderr:
                error = stderr.decode("utf-8")
                return [f"Error: Grep command failed: {error}"]
            return [f"Error: Grep command failed with return code {proc.returncode}"]

        # 解析输出并获取文件列表
        matching_files = stdout.decode("utf-8").strip().split("\n")

        # 过滤掉空条目
        matching_files = [f for f in matching_files if f]

        # 如果没有找到匹配的文件，返回空列表
        if not matching_files:
            return []

        # 按修改时间排序（最新的排在前面）
        matching_files.sort(key=lambda f: os.path.getmtime(f), reverse=True)

        return matching_files
    except Exception as e:
        # 捕获异常并返回错误信息列表
        return [f"Error: Failed to perform grep search: {str(e)}"]


async def ls(path: str, ignore: Optional[List[str]] = None) -> str:
    """Lists files and directories in a given path

    Args:
        path:
            The absolute path to the directory to list
        ignore:
            List of glob patterns to ignore (optional)

    Returns:
        A list of files and directories in the given path
    """
    try:
        # 标准化路径
        path = normalize_filepath(path)

        # 检查路径是否存在
        if not os.path.exists(path):
            return f"Error: Path not found: {path}"

        # 检查是否为目录
        if not os.path.isdir(path):
            return f"Error: Not a directory: {path}"

        # 获取指定路径下的所有文件和目录
        items = await asyncio.to_thread(os.listdir, path)

        # 如果提供了忽略模式，则应用过滤
        if ignore:
            filtered_items = []
            for item in items:
                # 构建完整路径用于匹配
                item_path = os.path.join(path, item)
                should_ignore = False

                # 检查是否匹配任何忽略模式
                for pattern in ignore:
                    if fnmatch.fnmatch(item, pattern) or fnmatch.fnmatch(item_path, pattern):
                        should_ignore = True
                        break

                # 如果不应该忽略，则添加到过滤列表
                if not should_ignore:
                    filtered_items.append(item)

            items = filtered_items

        # 构建完整路径列表
        full_paths = [os.path.join(path, item) for item in items]

        # 按类型排序（目录在前，0表示目录）然后按名称排序
        full_paths.sort(key=lambda p: (0 if os.path.isdir(p) else 1, p.lower()))

        # 用换行符连接所有路径
        return "\n".join(full_paths)
    except Exception as e:
        # 捕获异常并返回错误信息
        return f"Error: Failed to list directory: {str(e)}"


# 文件系统工具包列表，包含所有可用的文件操作工具函数
# 这个列表会被其他模块使用，来注册和发现可用的工具
# 包含：文件读取、编辑、写入、模式替换、文件搜索、内容搜索、目录列表等功能
toolkit = [
    read,              # 文件读取工具
    edit,              # 字符串替换编辑工具
    write,             # 文件写入工具
    search_and_replace, # 正则表达式搜索替换工具
    glob,              # 文件模式搜索工具
    grep,              # 内容正则表达式搜索工具
    ls                 # 目录列表工具
]