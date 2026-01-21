import os
import sys
import logging
from tokenize import Token
from typing import Any, AsyncIterator, Optional

import aiosqlite
import json
import html
from time import time
from jupyter_ai_persona_manager import BasePersona, PersonaDefaults
from jupyter_core.paths import jupyter_data_dir
from jupyterlab_chat.models import Message, NewMessage
from langchain.agents import create_agent
from langchain_core.messages import AIMessage, ToolMessage
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver

from .chat_models import ChatLiteLLM
from .logger import jupyternaut_logger
from .prompt_template import (
    JUPYTERNAUT_SYSTEM_PROMPT_TEMPLATE,
    JupyternautSystemPromptArgs,
)
from .toolkits.notebook import toolkit as nb_toolkit
from .toolkits.jupyterlab import toolkit as jlab_toolkit
from .toolkits.code_execution import toolkit as exec_toolkit

MEMORY_STORE_PATH = os.path.join(jupyter_data_dir(), "jupyter_ai", "memory.sqlite")

JUPYTERNAUT_AVATAR_PATH = str(
    os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../static", "jupyternaut.svg")
    )
)

MESSAGE_ICON = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgd2lkdGg9JzE0JyBoZWlnaHQ9JzE0Jz48Y2lyY2xlIGN4PScxMicgY3k9JzEyJyByPScxMicgZmlsbD0nIzJEOUNEQicvPjxwYXRoIGQ9J003LjUgOS4yaDl2MS4yaC05ek03LjUgMTIuMmg2djEuMmgtNnonIGZpbGw9JyNmZmYnLz48L3N2Zz4="


class MessageFormatter:
    """消息格式化器，负责将不同类型的消息转换为前端显示格式"""

    @staticmethod
    def format_ai_message(content: str) -> str:
        """格式化AI消息内容"""
        return f"<img src='{MESSAGE_ICON}' style='vertical-align: text-bottom; margin-right: 4px;' />{content}"

    @staticmethod
    def format_tool_call(name: str, args_html: str) -> str:
        """格式化工具调用消息"""
        return f"<code>{name}({args_html})</code>"

    @staticmethod
    def format_tool_result(content: str) -> str:
        """格式化工具执行结果"""
        return f"<code>{content}</code>"


class ToolCallProcessor:
    """通用工具调用处理器"""

    def __init__(self, logger):
        self.logger = logger

    async def process_tool_call(self, name: str, args: dict):
        """处理工具调用（标准化格式）"""
        # 记录工具调用
        args_str = json.dumps(args, ensure_ascii=False)
        self.logger.log_tool_call(name, args_str)

        # 发送工具调用信息到前端
        try:
            args_html = html.escape(args_str)
            tool_call_msg = MessageFormatter.format_tool_call(name, args_html)
            yield {"type": "complete_message", "content": tool_call_msg, "kind": "tool_call"}
        except Exception:
            self.logger.logger.debug("Failed to send tool_call to frontend", exc_info=True)

    async def process_tool_call_delta(self, tool_call_delta):
        """处理工具调用的增量数据（OpenAI格式）"""
        if func := getattr(tool_call_delta, 'function', None):
            if name := getattr(func, 'name', None):
                arguments = getattr(func, 'arguments', '{}') or '{}'
                self.logger.log_tool_call(name, arguments)

                # 格式化并发送工具调用信息
                try:
                    try:
                        args_obj = json.loads(arguments)
                        formatted_args = json.dumps(args_obj, ensure_ascii=False)
                    except:
                        formatted_args = arguments

                    args_html = html.escape(formatted_args)
                    tool_call_msg = MessageFormatter.format_tool_call(name, args_html)
                    yield {"type": "complete_message", "content": tool_call_msg, "kind": "tool_call"}
                except Exception:
                    self.logger.logger.debug("Failed to send tool_call to frontend", exc_info=True)


class ToolResultProcessor:
    """通用工具结果处理器"""

    def __init__(self, logger):
        self.logger = logger

    async def process_tool_result(self, token):
        """处理工具执行结果"""
        tool_name = getattr(token, 'name', 'unknown_tool')
        content = getattr(token, 'content', '').strip()

        if not content or content == 'null':
            return None

        # 统一格式记录：tool_name: content, success
        display = f"{tool_name}: {repr(content[:500])}"
        self.logger.log_tool_result(display)

        # 直接发送文本格式的工具执行结果
        try:
            content_html = html.escape(content[:50])
            # 使用MessageFormatter格式化结果
            message = MessageFormatter.format_tool_result(content_html)
            return {"type": "complete_message", "content": message, "kind": "tool_result"}
        except Exception:
            self.logger.logger.debug("Failed to send tool_result to frontend", exc_info=True)
            return None

    async def process_tool_message(self, msg):
        """处理ToolMessage格式的工具结果"""
        if isinstance(msg, ToolMessage) and msg.content:
            result_content = html.escape(str(msg.content))

            # 如果内容太长，仅显示前50个字节
            if len(result_content) > 50:
                result_content = result_content[:50] + "..."

            result_msg = MessageFormatter.format_tool_result(result_content)
            yield {"type": "complete_message", "content": result_msg, "kind": "tool_result"}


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
    """处理model节点的处理器"""

    async def process(self, node_output):
        """处理model节点的输出"""
        messages = node_output.get("messages", [])
        current_phase_response = ""

        for msg in messages:
            if isinstance(msg, AIMessage):
                # 处理文本内容
                if msg.content and isinstance(msg.content, str):
                    current_phase_response += msg.content
                    yield {"type": "chunk", "content": msg.content}

                # 处理工具调用
                if msg.tool_calls:
                    for tool_call in msg.tool_calls:
                        async for message in self.tool_call_processor.process_tool_call(
                            tool_call['name'], tool_call.get('args', {})
                        ):
                            yield message

        # 记录model阶段的响应
        if current_phase_response.strip():
            self.logger.log_llm_response(current_phase_response)


class ToolsNodeProcessor(NodeProcessor):
    """处理tools节点的处理器"""

    async def process(self, node_output):
        """处理tools节点的输出"""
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
    def get_processor(cls, node_name: str, logger) -> NodeProcessor:
        """获取对应节点类型的处理器"""
        processor_class = cls._processors.get(node_name)
        if processor_class:
            return processor_class(logger)
        return None


class MessagesStreamProcessor:
    """处理 LangGraph messages 流模式的处理器"""

    def __init__(self, logger):
        self.logger = logger
        self.current_node = None
        self.current_phase_response = ""
        self.pending_tool_calls = {}  # 存储未完成的工具调用
        self.tool_call_processor = ToolCallProcessor(logger)
        self.tool_result_processor = ToolResultProcessor(logger)

    async def process_message_token(self, token, metadata):
        """
        处理单个消息token

        Args:
            token: 消息token
            metadata: 元数据，包含 langgraph_node 信息

        Yields:
            消息字典，用于前端显示
        """
        node = metadata["langgraph_node"]

        # 处理节点切换
        if node != self.current_node:
            async for message in self._handle_node_change(node):
                yield message

        # 根据节点类型处理消息
        if node == "model":
            async for message in self._process_model_token(token):
                yield message
        elif node == "tools":
            async for message in self._process_tools_token(token):
                yield message

    async def _handle_node_change(self, new_node):
        """处理节点类型变化"""
        # 如果从tools阶段回到model阶段，记录上一轮model阶段的响应
        if (self.current_node == "tools" and new_node == "model" and
            self.current_phase_response.strip()):
            self.logger.log_llm_response(self.current_phase_response)
            self.current_phase_response = ""  # 重置当前阶段响应

        # 标记为新的节点并在切换到model节点时下一次chunk带图标
        self.current_node = new_node
        # 发送节点切换信号
        yield {"type": "new_message"}

    async def _process_model_token(self, token):
        """处理model节点的token"""
        # 处理工具调用意图 (OpenAI格式)
        if tool_calls_delta := getattr(token, 'additional_kwargs', {}).get('tool_calls'):
            for tool_call_delta in tool_calls_delta:
                async for message in self.tool_call_processor.process_tool_call_delta(tool_call_delta):
                    yield message

        # 处理文本内容（流式），仅在第一次chunk前添加图标
        if hasattr(token, 'content_blocks') and token.content_blocks:
            if hasattr(token, 'text') and token.text:
                self.current_phase_response += token.text
                yield {"type": "chunk", "content": token.text}

    async def _process_tools_token(self, token):
        """处理tools节点的token"""
        result_msg = await self.tool_result_processor.process_tool_result(token)
        if result_msg:
            yield result_msg

    async def finalize(self):
        """完成处理，记录最后的响应"""
        if self.current_phase_response.strip():
            self.logger.log_llm_response(self.current_phase_response)


class JupyternautPersona(BasePersona):
    """
    The Jupyternaut persona, the main persona provided by Jupyter AI.
    """

    def __init__(self, *args, **kwargs):
        """
        初始化JupyternautPersona实例

        该构造函数初始化Jupyternaut AI助手的主要组件和配置。
        继承自BasePersona类，设置基本的persona属性和行为。
        """
        super().__init__(*args, **kwargs)



    @property
    def defaults(self):
        """
        获取JupyternautPersona的默认配置属性

        返回包含头像路径、名称、描述等基本信息的PersonaDefaults对象。
        这些默认值定义了AI助手在JupyterLab中的基本身份信息和外观。

        Returns:
            PersonaDefaults: 包含name、avatar_path、description、system_prompt的配置对象
        """
        return PersonaDefaults(
            name="Jupyternaut",
            avatar_path=JUPYTERNAUT_AVATAR_PATH,
            description="The standard agent provided by JupyterLab. Currently has no tools.",
            system_prompt="...",
        )

    @property
    def yroom_manager(self):
        """
        获取Y房间管理器，用于管理协作文档和实时同步

        Y房间管理器负责处理Jupyter文档的协作编辑功能，
        包括多用户同时编辑、状态同步、光标位置共享等。
        通过这个管理器可以访问和管理所有的协作房间。

        Returns:
            Y房间管理器实例，用于协作文档管理
        """
        return self.parent.serverapp.web_app.settings["yroom_manager"]

    async def get_memory_store(self):
        """
        获取或创建记忆存储器，用于持久化对话历史

        该方法实现单例模式，确保每个JupyternautPersona实例只创建一个记忆存储器。
        记忆存储器基于SQLite数据库，用于保存对话上下文和历史记录，
        支持LangGraph的checkpoint功能，实现对话的连续性和状态恢复。

        记忆存储路径默认为Jupyter数据目录下的jupyter_ai/memory.sqlite文件。

        Returns:
            AsyncSqliteSaver: 异步SQLite记忆存储器实例
        """
        if not hasattr(self, "_memory_store"):
            conn = await aiosqlite.connect(MEMORY_STORE_PATH, check_same_thread=False)
            self._memory_store = AsyncSqliteSaver(conn)
        return self._memory_store

    def get_tools(self):
        """
        获取Jupyternaut可用的所有工具集合

        该方法整合了三个主要的工具包：
        - nb_toolkit: notebook操作工具（单元格增删改查、文件操作等）
        - jlab_toolkit: JupyterLab界面工具（文件管理、命令执行等）
        - exec_toolkit: 代码执行工具（Python代码运行、结果获取等）

        这些工具为AI助手提供了与Jupyter环境交互的能力，
        使其能够执行文件操作、代码运行、notebook编辑等任务。

        Returns:
            list: 所有可用工具的列表，供LangChain agent使用
        """
        tools = nb_toolkit
        tools += jlab_toolkit
        tools += exec_toolkit
        return tools

    async def get_agent(self, model_id: str, model_args, system_prompt: str):
        """
        创建并配置LangChain AI代理实例

        该方法是JupyternautPersona的核心，负责创建完整的AI代理链。
        代理集成了语言模型、记忆系统、工具集和系统提示，
        能够处理复杂的多步骤任务和工具调用。

        创建流程：
        1. 初始化ChatLiteLLM模型（支持流式响应）
        2. 获取SQLite记忆存储器
        3. 使用LangGraph的create_agent创建代理，集成所有组件

        Args:
            model_id (str): 语言模型的标识符（如"gpt-4", "claude-3"等）
            model_args (dict): 模型初始化参数（API密钥、温度等）
            system_prompt (str): 系统提示词，定义AI助手的角色和行为

        Returns:
            LangGraph Agent: 配置完整的AI代理实例，支持工具调用和记忆
        """
        model = ChatLiteLLM(**model_args, model=model_id, streaming=True)
        memory_store = await self.get_memory_store()

        return create_agent(
            model,
            system_prompt=system_prompt,
            checkpointer=memory_store,
            tools=self.get_tools(),
        )

    async def process_message(self, message: Message) -> None:
        """
        处理用户发送的消息，是JupyternautPersona的核心消息处理方法

        该方法实现了完整的消息处理流程：从接收用户输入到生成AI响应的全过程。
        包括配置验证、代理创建、上下文设置、流式响应处理等关键步骤。

        处理流程：
        1. 验证必要的配置（config_manager、chat_model）
        2. 从配置管理器获取模型参数和设置
        3. 生成个性化的系统提示词
        4. 创建集成工具和记忆的AI代理
        5. 记录用户输入用于日志分析
        6. 设置对话上下文（线程ID、用户名）
        7. 根据配置选择流式响应模式（messages或updates）
        8. 流式输出AI响应到聊天界面

        支持的功能：
        - 多模型支持（GPT、Claude等）
        - 工具调用和代码执行
        - 实时协作感知
        - 对话历史记忆
        - 错误处理和用户反馈

        Args:
            message (Message): 用户发送的消息对象，包含发送者、内容、时间等信息
        """
        try:
            if not hasattr(self, "config_manager"):
                self.send_message(
                    "Jupyternaut requires the `jupyter_ai_jupyternaut` server extension package.\n\n",
                    "Please make sure to first install that package in your environment & restart the server.",
                )
                return

            if not self.config_manager.chat_model:
                self.send_message(
                    "No chat model is configured.\n\n"
                    "You must set one first in the Jupyter AI settings, found in 'Settings > AI Settings' from the menu bar."
                )
                return

            # 创建agent
            model_id = self.config_manager.chat_model
            model_args = self.config_manager.chat_model_args
            system_prompt = self.get_system_prompt(model_id=model_id, message=message)
            agent = await self.get_agent(
                model_id=model_id, model_args=model_args, system_prompt=system_prompt
            )

            # 记录用户请求
            jupyternaut_logger.log_llm_input(model_id, message.sender, message.body)

            # 创建上下文
            context = {
                "thread_id": self.ychat.get_id(),
                "username": message.sender
            }

            # 根据配置选择流模式
            stream_mode = self.config_manager.stream_mode
            if stream_mode == "updates":
                response_aiter = self._create_updates_aiter(agent, message, context)
            else:  # 默认使用messages模式
                response_aiter = self._create_messages_aiter(agent, message, context)

            await self.stream_message(response_aiter)

        except Exception as e:
            # 记录异常到日志系统，便于调试和监控
            self.log.error(
                f"Persona '{self.name}' encountered an exception when processing message."
            )
            self.log.exception(e)

            # 向用户发送简化的错误消息，避免暴露内部技术细节
            try:
                self.send_message("抱歉，处理您的消息时出现了错误，请稍后重试。")
            except Exception as send_error:
                # 如果连发送错误消息都失败了，至少记录日志，确保问题被追踪
                self.log.error(f"Failed to send error message to user: {send_error}")

    async def _process_node_updates(self, chunk):
        """
        处理LangGraph节点更新的异步生成器

        该方法专门处理LangGraph代理在"updates"流模式下返回的节点更新数据。
        使用策略模式将不同节点类型的处理逻辑分离到专门的处理器中。

        Args:
            chunk: LangGraph返回的节点更新字典，格式为 {node_name: node_output}

        Yields:
            消息字典，用于stream_message方法，支持chunk、complete_message等类型
        """
        for node_name, node_output in chunk.items():
            processor = NodeProcessorFactory.get_processor(node_name, jupyternaut_logger)
            if processor:
                async for message in processor.process(node_output):
                    yield message

    async def _create_messages_aiter(self, agent, message, context):
        """
        创建基于messages模式的异步迭代器，实现实时流式响应

        该方法实现LangGraph的"messages"流模式，提供最细粒度的响应流。
        使用MessagesStreamProcessor处理复杂的消息流逻辑，重用已有的组件。

        工作原理：
        - 使用agent.astream()的messages模式监听所有消息token
        - 实时处理model节点的文本输出和工具调用
        - 处理tools节点的执行结果
        - 根据节点切换自动创建新的消息块
        - 支持工具调用参数的格式化和显示

        消息处理流程：
        1. 监听agent的实时消息流
        2. 使用MessagesStreamProcessor处理每个token
        3. 格式化工具调用和结果显示
        4. 自动管理消息分块（文本/工具调用/结果）
        5. 记录完整的对话日志

        Args:
            agent: 配置好的LangGraph代理实例
            message: 用户输入的消息对象
            context: 包含thread_id和username的上下文字典

        Yields:
            dict: 消息字典，包含type和content字段，用于stream_message处理
        """
        processor = MessagesStreamProcessor(jupyternaut_logger)

        async for token, metadata in agent.astream(
            {"messages": [{"role": "user", "content": message.body}]},
            {"configurable": context},
            stream_mode="messages",
        ):
            async for message in processor.process_message_token(token, metadata):
                yield message

        # 完成处理，记录最后的响应
        await processor.finalize()

    async def _create_updates_aiter(self, agent, message, context):
        """
        创建基于updates模式的异步迭代器，实现批量处理响应

        该方法实现LangGraph的"updates"流模式，采用批量处理策略。
        与messages模式的逐token处理不同，updates模式按节点完成情况批量返回结果，
        适合需要完整节点输出的场景。

        处理流程：
        1. 使用agent.astream()的updates模式监听节点完成事件
        2. 当某个节点（model/tools）完成时，批量获取其完整输出
        3. 调用_process_node_updates()方法处理节点输出
        4. 将批量结果转换为流式消息格式

        适用场景：
        - 需要节点完整输出的情况
        - 对实时性要求不高，但需要完整结果的场景
        - 调试和日志记录（可以看到完整的节点输出）

        Args:
            agent: 配置好的LangGraph代理实例
            message: 用户输入的消息对象
            context: 包含thread_id和username的上下文字典

        Yields:
            dict: 消息字典，通过_process_node_updates处理后的流式消息
        """
        async for chunk in agent.astream(
            {"messages": [{"role": "user", "content": message.body}]},
            {"configurable": context},
            stream_mode="updates",
        ):
            # 记录节点更新
            jupyternaut_logger.logger.info(chunk)


            # 处理节点更新
            async for item in self._process_node_updates(chunk):
                yield item

    def get_system_prompt(
        self, model_id: str, message: Message
    ) -> list[dict[str, Any]]:
        """
        生成个性化的系统提示词，包含上下文和附件信息

        该方法根据当前对话上下文动态生成AI助手的系统提示词。
        系统提示词定义了AI助手的角色、行为准则和能力范围，
        是影响AI响应质量的关键因素。

        生成逻辑：
        1. 处理消息附件（代码片段、文件等），转换为字符串格式
        2. 添加用户信息（用户名）到上下文
        3. 使用JupyternautSystemPromptArgs构建提示词参数
        4. 通过JUPYTERNAUT_SYSTEM_PROMPT_TEMPLATE渲染最终提示词

        个性化因素：
        - 模型类型（GPT/Claude等可能需要不同提示风格）
        - 用户身份信息
        - 对话上下文和附件
        - Persona的角色设定

        Args:
            model_id (str): 当前使用的语言模型ID
            message (Message): 用户消息对象，包含附件和发送者信息

        Returns:
            list[dict[str, Any]]: 系统提示词的结构化表示，通常为消息列表格式
        """

        context = self.process_attachments(message) or ""
        context = f"User's username is '{message.sender}'\n\n" + context

        system_msg_args = JupyternautSystemPromptArgs(
            model_id=model_id,
            persona_name=self.name,
            context=context,
        ).model_dump()

        return JUPYTERNAUT_SYSTEM_PROMPT_TEMPLATE.render(**system_msg_args)

    def shutdown(self):
        """
        优雅关闭JupyternautPersona，清理资源

        该方法在Persona被销毁或系统关闭时调用，确保所有资源被正确释放。
        主要负责清理持久化连接，避免资源泄漏。

        清理流程：
        1. 检查是否存在_memory_store实例
        2. 如果存在，异步关闭SQLite数据库连接
        3. 调用父类的shutdown方法进行其他清理工作

        注意：数据库连接的关闭是异步操作，通过event_loop调度执行，
        确保在事件循环中正确处理异步清理任务。

        这对于长时间运行的Jupyter服务器很重要，可以防止数据库连接池耗尽。
        """
        if hasattr(self, "_memory_store"):
            self.parent.event_loop.create_task(self._memory_store.conn.close())
        super().shutdown()

    async def stream_message(
        self, reply_stream: "AsyncIterator"
    ) -> None:
        """
        将异步迭代器流式输出到YChat消息系统中

        该方法是Jupyternaut与聊天界面的桥梁，负责将AI的流式响应转换为
        可在聊天界面显示的消息格式。支持复杂的多步骤对话流程。

        核心功能：
        - 支持顺序消息创建：文本 → 工具调用 → 结果 → 文本
        - 处理不同类型的消息块（chunk、complete_message、new_message）
        - 管理消息流的连续性和分块
        - 设置协作感知状态（正在写作状态）

        消息处理逻辑：
        1. 设置"isWriting"状态，通知其他用户AI正在响应
        2. 遍历响应流，根据消息类型分别处理：
           - "new_message": 强制开始新消息
           - "complete_message": 创建独立的完整消息（如工具结果）
           - "chunk": 流式追加到当前消息
        3. 自动管理消息ID，确保连续的流式更新
        4. 处理各种异常情况，确保稳定性

        协作感知集成：
        - 通过awareness.set_local_state_field()设置写作状态
        - 支持多用户同时看到AI的实时响应状态

        Args:
            reply_stream (AsyncIterator): AI响应的异步迭代器，
                生成包含type和content字段的字典对象

        Raises:
            各种处理异常都会被捕获并记录，但不会中断用户体验
        """
        stream_id: Optional[str] = None
        
        try:
            self.awareness.set_local_state_field("isWriting", True)
            
            async for item in reply_stream:
                # Handle dictionary items from our custom iterator
                if isinstance(item, dict):
                    msg_type = item.get("type")
                    content = item.get("content")
                    
                    if msg_type == "new_message":
                        # Force start a new message on next chunk/content
                        stream_id = None
                        continue
                        
                    elif msg_type == "complete_message":
                        # Send a complete, standalone message (like tool call or result)
                        # This should always be a new message entry
                        self.ychat.add_message(
                            NewMessage(body=content, sender=self.id)
                        )
                        # After a complete message, next text should start a new message
                        stream_id = None
                        continue
                        
                    elif msg_type == "chunk":
                        # Standard text streaming
                        chunk = content
                    else:
                        continue
                else:
                    # Fallback for standard string/object chunks (though we expect dicts now)
                    chunk = item
                    if not isinstance(chunk, str):
                        if hasattr(chunk, 'choices'):
                             chunk = chunk.choices[0].delta.content
                        else:
                             continue

                if not chunk:
                    continue

                if not stream_id:
                    stream_id = self.ychat.add_message(
                        NewMessage(body="", sender=self.id)
                    )
                    self.awareness.set_local_state_field("isWriting", stream_id)

                assert stream_id
                self.ychat.update_message(
                    Message(
                        id=stream_id,
                        body=chunk,
                        time=time(),
                        sender=self.id,
                        raw_time=False,
                    ),
                    append=True,
                )
        except Exception as e:
            self.log.error(
                f"Persona '{self.name}' encountered an exception printed below when attempting to stream output."
            )
            self.log.exception(e)
        finally:
            self.awareness.set_local_state_field("isWriting", False)
