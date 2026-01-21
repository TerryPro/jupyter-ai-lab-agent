"""
LangGraph updates 模式的批量处理逻辑。
"""

from typing import AsyncIterator

from langchain_core.messages import AIMessage, HumanMessage

from ..chat_history import ChatHistoryManager
from .stream_common import ToolCallProcessor, ToolResultProcessor


class NodeProcessor:
    """节点处理器基类"""

    def __init__(self, logger):
        self.logger = logger
        self.tool_call_processor = ToolCallProcessor(logger)
        self.tool_result_processor = ToolResultProcessor(logger)

    async def process(self, node_output):
        """处理节点输出，返回消息生成器"""
        raise NotImplementedError


class ModelNodeProcessor(NodeProcessor):
    """处理 model 节点的处理器"""

    async def process(self, node_output):
        """处理 model 节点的输出"""
        messages = node_output.get("messages", [])
        current_phase_response = ""

        for msg in messages:
            if isinstance(msg, AIMessage):
                if msg.content and isinstance(msg.content, str):
                    current_phase_response += msg.content
                    yield {"type": "chunk", "content": msg.content}

                if msg.tool_calls:
                    for tool_call in msg.tool_calls:
                        async for message in self.tool_call_processor.process_tool_call(
                            tool_call["name"],
                            tool_call.get("args", {}),
                            tool_call.get("id"),
                        ):
                            yield message

        if current_phase_response.strip():
            self.logger.log_llm_response(current_phase_response)


class ToolsNodeProcessor(NodeProcessor):
    """处理 tools 节点的处理器"""

    async def process(self, node_output):
        """处理 tools 节点的输出"""
        messages = node_output.get("messages", [])
        for msg in messages:
            async for message in self.tool_result_processor.process_tool_message(msg):
                yield message


class NodeProcessorFactory:
    """节点处理器工厂"""

    _processors = {
        "model": ModelNodeProcessor,
        "tools": ToolsNodeProcessor,
    }

    @classmethod
    def get_processor(cls, node_name: str, logger) -> NodeProcessor | None:
        """获取对应节点类型的处理器"""
        processor_class = cls._processors.get(node_name)
        if processor_class:
            return processor_class(logger)
        return None


async def process_node_updates(chunk: dict, logger, processors: dict[str, NodeProcessor]):
    """处理 LangGraph updates 模式的单次 chunk 输出"""
    for node_name, node_output in chunk.items():
        processor = processors.get(node_name)
        if processor is None:
            processor = NodeProcessorFactory.get_processor(node_name, logger)
            if processor:
                processors[node_name] = processor
        if processor:
            async for message in processor.process(node_output):
                yield message


async def create_updates_aiter(agent, message: dict, context: dict, room_id: str, logger) -> AsyncIterator[dict]:
    """创建基于 updates 模式的异步迭代器，用于批量处理节点输出"""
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

    processors: dict[str, NodeProcessor] = {}
    async for chunk in agent.astream(
        {"messages": messages},
        {"configurable": context},
        stream_mode="updates",
    ):
        logger.logger.info(chunk)
        async for item in process_node_updates(chunk, logger, processors):
            yield item
