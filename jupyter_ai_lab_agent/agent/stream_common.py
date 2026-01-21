"""
通用的消息格式化与工具调用/结果处理逻辑。
"""

import html
import json
from typing import Optional

from langchain_core.messages import ToolMessage


MESSAGE_ICON = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgd2lkdGg9JzE0JyBoZWlnaHQ9JzE0Jz48Y2lyY2xlIGN4PScxMicgY3k9JzEyJyByPScxMicgZmlsbD0nIzJEOUNEQicvPjxwYXRoIGQ9J003LjUgOS4yaDl2MS4yaC05ek03LjUgMTIuMmg2djEuMmgtNnonIGZpbGw9JyNmZmYnLz48L3N2Zz4="


class MessageFormatter:
    """消息格式化器，负责将不同类型的消息转换为前端显示格式"""

    @staticmethod
    def format_ai_message(content: str) -> str:
        """格式化AI消息内容"""
        return (
            f"<img src='{MESSAGE_ICON}' style='vertical-align: text-bottom; margin-right: 4px;' />{content}"
        )


class ToolCallProcessor:
    """通用工具调用处理器"""

    def __init__(self, logger):
        self.logger = logger
        self._emitted_tool_call_ids: set[str] = set()
        self._emitted_tool_call_fingerprints: set[str] = set()
        self._pending_tool_calls: dict[str, dict[str, str]] = {}

    def _fingerprint(self, name: str, args_str: str) -> str:
        """为一次工具调用生成稳定指纹，用于无 call_id 场景去重"""
        return f"{name}:{args_str}"

    def _try_extract_delta_fields(
        self, tool_call_delta
    ) -> tuple[Optional[str], Optional[str], Optional[str]]:
        """从多种 delta 结构中提取 (id, name, arguments)"""
        call_id: Optional[str] = None
        func = None

        if isinstance(tool_call_delta, dict):
            call_id = tool_call_delta.get("id")
            func = tool_call_delta.get("function")
            if isinstance(func, dict):
                name = func.get("name")
                arguments = func.get("arguments")
                return call_id, name, arguments
            return call_id, None, None

        call_id = getattr(tool_call_delta, "id", None)
        func = getattr(tool_call_delta, "function", None)
        name = getattr(func, "name", None) if func else None
        arguments = getattr(func, "arguments", None) if func else None
        return call_id, name, arguments

    async def process_tool_call(self, name: str, args: dict, call_id: Optional[str] = None):
        """处理工具调用（标准化格式）"""
        if call_id and call_id in self._emitted_tool_call_ids:
            return

        args_str = json.dumps(args, ensure_ascii=False)
        if self._fingerprint(name, args_str) in self._emitted_tool_call_fingerprints:
            return
        self.logger.log_tool_call(name, args_str)

        try:
            # 构造完整的工具调用数据结构
            tool_data = {
                "name": name,
                "arguments": args
            }
            content_json = json.dumps(tool_data, ensure_ascii=False)
            
            yield {"type": "complete_message", "content": content_json, "kind": "tool_call"}
            self._emitted_tool_call_fingerprints.add(self._fingerprint(name, args_str))
            if call_id:
                self._emitted_tool_call_ids.add(call_id)
        except Exception:
            self.logger.logger.debug("Failed to send tool_call to frontend", exc_info=True)

    async def process_tool_call_delta(self, tool_call_delta):
        """处理工具调用的增量数据，直到参数可解析为完整 JSON 才发送一次"""
        call_id, name, arguments = self._try_extract_delta_fields(tool_call_delta)
        
        # 尝试从 pending 中恢复 name
        if not name and call_id and call_id in self._pending_tool_calls:
            name = self._pending_tool_calls[call_id]["name"]

        if not name:
            # 如果没有 name 且无法恢复，尝试检查是否是纯参数更新且只有一个 pending
            if not call_id and len(self._pending_tool_calls) == 1:
                # 假设属于当前唯一的 pending call
                call_id = list(self._pending_tool_calls.keys())[0]
                name = self._pending_tool_calls[call_id]["name"]
            elif not call_id:
                # 实在无法关联到具体工具调用，忽略
                return

        if call_id and call_id in self._emitted_tool_call_ids:
            return

        arguments = arguments or ""

        if call_id:
            pending = self._pending_tool_calls.setdefault(call_id, {"name": "", "arguments": ""})
            if name:
                pending["name"] = name
            if arguments:
                pending["arguments"] += arguments
            arguments_to_parse = pending["arguments"]
            # 确保 name 被设置（如果是新创建的 pending）
            name = pending["name"]
        else:
            arguments_to_parse = arguments

        if not name:
            return

        try:
            args_obj = json.loads(arguments_to_parse)
        except Exception:
            return

        formatted_args = json.dumps(args_obj, ensure_ascii=False)
        if self._fingerprint(name, formatted_args) in self._emitted_tool_call_fingerprints:
            if call_id:
                self._emitted_tool_call_ids.add(call_id)
                self._pending_tool_calls.pop(call_id, None)
            return
        self.logger.log_tool_call(name, formatted_args)

        try:
            # 构造完整的工具调用数据结构
            tool_data = {
                "name": name,
                "arguments": args_obj
            }
            content_json = json.dumps(tool_data, ensure_ascii=False)

            yield {"type": "complete_message", "content": content_json, "kind": "tool_call"}
            self._emitted_tool_call_fingerprints.add(self._fingerprint(name, formatted_args))
            if call_id:
                self._emitted_tool_call_ids.add(call_id)
                self._pending_tool_calls.pop(call_id, None)
        except Exception:
            self.logger.logger.debug("Failed to send tool_call to frontend", exc_info=True)


class ToolResultProcessor:
    """通用工具结果处理器"""

    def __init__(self, logger):
        self.logger = logger

    async def process_tool_result(self, token):
        """处理工具执行结果"""
        tool_name = "unknown_tool"
        content = ""

        if isinstance(token, dict):
            tool_name = token.get("name", "unknown_tool")
            content = token.get("content", "")
            if content:
                content = content.strip()
        else:
            tool_name = getattr(token, "name", "unknown_tool")
            content = getattr(token, "content", "")
            if content:
                content = content.strip()

        if not content or content == "null":
            return None

        display = f"{tool_name}: {repr(content[:500])}"
        self.logger.log_tool_result(display)

        try:
            # 直接发送原始内容，不进行 HTML 转义或截断
            return {"type": "complete_message", "content": content, "kind": "tool_result"}
        except Exception:
            self.logger.logger.debug("Failed to send tool_result to frontend", exc_info=True)
            return None

    async def process_tool_message(self, msg):
        """处理 ToolMessage 格式的工具结果"""
        if isinstance(msg, ToolMessage) and msg.content:
            # 直接发送原始内容，不进行截断
            result_content = str(msg.content)
            yield {"type": "complete_message", "content": result_content, "kind": "tool_result"}
