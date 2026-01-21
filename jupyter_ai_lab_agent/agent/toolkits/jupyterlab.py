import os  # 导入操作系统接口模块，用于文件路径操作
from typing import Optional  # 导入类型提示模块，用于可选参数类型定义
from jupyterlab_commands_toolkit.tools import execute_command  # 导入JupyterLab命令执行工具

from .utils import get_serverapp  # 导入工具函数，用于获取服务器应用实例


async def open_file(file_path: str):
    """
    Opens a file in JupyterLab main area

    Args:
        file_path: Path to the file relative to jupyter root

    Returns:
        dict: A dictionary containing the response from JupyterLab
        The structure includes:
        - success (bool): Whether the command executed successfully
        - result (any): The return value after opening the file
        - error (str, optional): Error message if the command failed

    Raises:
        asyncio.TimeoutError: If the frontend doesn't respond within the timeout period

    """
    # 如果文件路径是绝对路径，将其转换为相对于jupyter根目录的相对路径
    if os.path.isabs(file_path):
        try:
            # 获取服务器应用实例
            serverapp = get_serverapp()
            # 获取jupyter根目录
            root_dir = serverapp.root_dir
        except Exception:
            # 如果服务器应用不可用，则回退到当前工作目录
            root_dir = os.getcwd()

        try:
            # 将绝对路径转换为从jupyter根目录开始的相对路径
            file_path = os.path.relpath(file_path, root_dir)
        except ValueError:
            # 如果路径在不同的驱动器上（Windows），保持绝对路径不变
            # JupyterLab可能仍能处理它
            pass

    # 执行打开文档的命令
    return await execute_command("docmanager:open", {"path": file_path})


async def run_all_cells():
    """
    Runs all cells in the currently active Jupyter notebook
    """
    return await execute_command("notebook:run-all-cells")


async def run_cell(cell_id: str, username: Optional[str] = None) -> dict:
    """
    Runs a specific cell in the active notebook by selecting it and executing it.

    Args:
        cell_id: The UUID of the cell to run, or a numeric index as string
        username: Optional username to get the active cell for that specific user

    Returns:
        dict: A dictionary containing the response from the run-cell command

    Raises:
        ValueError: If the cell_id is not found in the notebook
        RuntimeError: If there is no active notebook or notebook is not currently open
    """
    # 导入notebook模块的选择单元格函数
    from .notebook import select_cell

    # 首先，选择目标单元格
    await select_cell(cell_id, username)

    # 然后运行当前选中的单元格
    return await execute_command("notebook:run-cell")


async def select_cell_below():
    """
    Moves the cursor down to select the cell below the currently selected cell
    """
    return await execute_command("notebook:move-cursor-down")


async def select_cell_above():
    """
    Moves the cursor up to select the cell above the currently selected cell
    """
    return await execute_command("notebook:move-cursor-up")


async def restart_kernel():
    """
    Restarts the notebook kernel, useful when new packages are installed
    """
    return await execute_command("notebook:restart-kernel")


# JupyterLab工具包列表，包含所有可用的JupyterLab界面操作工具函数
# 这个列表会被其他模块使用，来注册和发现可用的工具
# 包含：文件打开、单元格运行、全部单元格运行、内核重启等功能
toolkit = [open_file, run_cell, run_all_cells, restart_kernel]
