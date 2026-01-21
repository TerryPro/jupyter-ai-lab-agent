"""
LangGraph messages 模式的流式处理逻辑。
"""

import json
from typing import AsyncIterator

from langchain_core.messages import AIMessage, HumanMessage

from ..chat_history import ChatHistoryManager
from .stream_common import ToolCallProcessor, ToolResultProcessor


class MessagesStreamProcessor:
    """处理 LangGraph messages 流模式的处理器"""

    def __init__(self, logger):
        self.logger = logger
        self.current_node = None
        self.current_phase_response = ""
        self.tool_call_processor = ToolCallProcessor(logger)
        self.tool_result_processor = ToolResultProcessor(logger)
        self._tool_activity_seen = False

    def _should_suppress_tool_activity_text(self, token_text: str) -> bool:
        """判断是否需要抑制与工具调用相关的噪声文本输出"""
        stripped = token_text.strip()
        if not stripped:
            return True
        if len(stripped) > 32:
            return False
        allowed = set("(){}[],:\"' \n\t")
        return all(ch in allowed for ch in stripped)

    async def process_message_token(self, token, metadata):
        """处理单个消息 token，并产出给前端的消息字典"""
        node = metadata["langgraph_node"]

        if node != self.current_node:
            async for message in self._handle_node_change(node):
                yield message

        if node == "model":
            async for message in self._process_model_token(token):
                yield message
        elif node == "tools":
            async for message in self._process_tools_token(token):
                yield message

    async def _handle_node_change(self, new_node):
        """处理节点类型变化"""
        if self.current_node == "tools" and new_node == "model" and self.current_phase_response.strip():
            self.logger.log_llm_response(self.current_phase_response)
            self.current_phase_response = ""

        self.current_node = new_node
        yield {"type": "new_message"}

    async def _process_model_token(self, token):
        """处理 model 节点的 token"""
        # 1. 处理 tool_calls_delta (OpenAI 流式格式)
        tool_calls_delta = getattr(token, "additional_kwargs", {}).get("tool_calls")
        if tool_calls_delta:
            self._tool_activity_seen = True
            for tool_call_delta in tool_calls_delta:
                async for message in self.tool_call_processor.process_tool_call_delta(tool_call_delta):
                    yield message
            # 处理了 delta 后通常不需要再处理下面的全量字段，直接返回
            return

        # 2. 处理 tool_call_chunks (LangChain 标准流式块)
        tool_call_chunks = getattr(token, "tool_call_chunks", None)
        if tool_call_chunks:
            self._tool_activity_seen = True
            for chunk in tool_call_chunks:
                # 转换 chunk 为 delta 格式以便复用逻辑
                chunk_id = getattr(chunk, "id", None)
                chunk_name = getattr(chunk, "name", None)
                chunk_args = getattr(chunk, "args", None)

                if isinstance(chunk, dict):
                    chunk_id = chunk.get("id")
                    chunk_name = chunk.get("name")
                    chunk_args = chunk.get("args")

                # 如果 args 是字典，转换为 JSON 字符串
                if isinstance(chunk_args, dict):
                    chunk_args = json.dumps(chunk_args, ensure_ascii=False)
                
                # 构造 mock delta
                mock_delta = {
                    "id": chunk_id,
                    "function": {"name": chunk_name, "arguments": chunk_args or ""},
                }
                async for message in self.tool_call_processor.process_tool_call_delta(mock_delta):
                    yield message
            return

        # 3. 处理 tool_calls (完整工具调用，非流式或流式终态)
        # 注意：在某些流式实现中，tool_calls 可能在每个 chunk 都出现，导致重复
        # 我们通常只在没有处理过 delta/chunks 时才回退到这里，或者依赖 ToolCallProcessor 的去重机制
        tool_calls = getattr(token, "tool_calls", None)
        if tool_calls:
            self._tool_activity_seen = True
            for tool_call in tool_calls:
                async for message in self.tool_call_processor.process_tool_call(
                    tool_call["name"],
                    tool_call.get("args", {}),
                    tool_call.get("id"),
                ):
                    yield message
            # 同样，如果有 tool_calls，通常不需要处理文本内容
            return

        # 4. 处理文本内容
        token_text = None
        if isinstance(token, str):
            token_text = token
        else:
            token_text = getattr(token, "text", None)
            if not token_text:
                content = getattr(token, "content", None)
                if isinstance(content, str):
                    token_text = content

        # 如果之前看到了工具活动，且当前文本看起来像是工具调用的残留噪声（如空白、符号），则抑制
        if token_text and self._tool_activity_seen and self._should_suppress_tool_activity_text(token_text):
            return

        if token_text:
            self.current_phase_response += token_text
            yield {"type": "chunk", "content": token_text}

    async def _process_tools_token(self, token):
        """处理 tools 节点的 token"""
        result_msg = await self.tool_result_processor.process_tool_result(token)
        if result_msg:
            yield result_msg

    async def finalize(self):
        """完成处理，记录最后的响应"""
        if self.current_phase_response.strip():
            self.logger.log_llm_response(self.current_phase_response)


async def create_messages_aiter(agent, message: dict, context: dict, room_id: str, logger) -> AsyncIterator[dict]:
    """创建基于 messages 模式的异步迭代器，用于实时流式输出"""
    processor = MessagesStreamProcessor(logger)

    history_data = ChatHistoryManager.read_history(room_id)
    messages = []
    for msg in history_data:
        role = msg.get("sender")
        body = msg.get("body", "")
        if role == "user":
            messages.append(HumanMessage(content=body))
        elif role == "agent":
            messages.append(AIMessage(content=body))

    messages.append(HumanMessage(content=message.get("body", "")))

    async for token, metadata in agent.astream(
        {"messages": messages},
        {"configurable": context},
        stream_mode="messages",
    ):
        async for out in processor.process_message_token(token, metadata):
            yield out

    await processor.finalize()
