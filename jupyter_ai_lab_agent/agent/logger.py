import os
import sys
import logging
from logging.handlers import RotatingFileHandler


class JupyternautLogger:
    """Jupyternaut 专用日志管理器"""

    def __init__(self):
        self._logger = None
        self._setup_logging()

    def _setup_logging(self):
        """设置 Jupyternaut 专用日志记录"""
        # 创建专门的 logger
        self._logger = logging.getLogger("jupyter_ai_lab_agent")
        self._logger.setLevel(logging.INFO)
        self._logger.propagate = False  # 防止传播到其他 logger

        # 确保日志目录存在 - 使用项目目录下的logs文件夹
        # 从当前文件位置向上查找项目根目录 (JuServer/logs)
        log_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "logs"))
        if not os.path.exists(log_dir):
            try:
                os.makedirs(log_dir)
            except Exception as e:
                print(f"Failed to create log directory {log_dir}: {e}", file=sys.stderr)
                return

        # 避免重复添加 Handler
        if not self._logger.handlers:
            # 文件日志处理器
            log_file = os.path.join(log_dir, "jupyter_ai_lab_agent.log")
            file_handler = RotatingFileHandler(
                log_file, maxBytes=10*1024*1024, backupCount=5, encoding='utf-8'
            )
            file_handler.setFormatter(logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            ))
            self._logger.addHandler(file_handler)

            # 控制台日志处理器（可选，用于调试）
            console_handler = logging.StreamHandler()
            console_handler.setFormatter(logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            ))
            self._logger.addHandler(console_handler)

    @property
    def logger(self):
        """获取日志器实例"""
        return self._logger

    def get_node_summary(self, node_type, node_data, tool_calls=None):
        """生成简化节点处理总结"""
        return "Phase completed"

    def log_llm_response(self, response: str):
        """记录LLM响应"""
        if response.strip():
            # 显示字符数统计和内容摘要
            total_chars = len(response)
            if total_chars <= 100:
                content_display = response
            else:
                start_content = response[:50]
                end_content = response[-50:]
                content_display = f"{start_content}...{end_content}"

            self._logger.info(f"LLM Response - Total {total_chars} chars: Content: {repr(content_display)}")
            #self._logger.info(f"[LLM Response] {response}")

    def log_tool_call(self, tool_name: str, arguments: str):
        """记录ToolCall信息"""
        self._logger.info(f"[ToolCall] {tool_name}: {arguments}")

    def log_tool_result(self, result: str, success: bool = True):
        """记录Tool执行结果"""
        if success:
            self._logger.info(f"[ToolResult] {result}")
        else:
            self._logger.info(f"[ToolResult] failed: {result}")

    def log_llm_input(self, model_id: str, user: str, message: str):
        """记录LLM输入"""
        self._logger.info(f"LLM Input - Model: {model_id}, User: {user}, Message: {message}")


# 全局日志实例
jupyternaut_logger = JupyternautLogger()
