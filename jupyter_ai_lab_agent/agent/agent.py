"""
Simplified Jupyternaut implementation for Jupyter AI Lab
"""

import asyncio
from typing import AsyncIterator, Optional, Dict, Any
from time import time

from langchain.agents import create_agent

from .chat_models import ChatLiteLLM
from .toolkits.notebook import toolkit as nb_toolkit
from .toolkits.jupyterlab import toolkit as jlab_toolkit
from .toolkits.code_execution import toolkit as exec_toolkit
from ..chat_history import ChatHistoryManager
from .logger import jupyternaut_logger
from .prompt_template import (
    JUPYTERNAUT_SYSTEM_PROMPT_TEMPLATE,
    JupyternautSystemPromptArgs,
)
from .stream_messages import create_messages_aiter
from .stream_updates import create_updates_aiter

class LabChatAgent:
    """Agent that handles AI conversations for Jupyter AI Lab chat rooms"""

    def __init__(self, config_manager, room_id: str, log):
        self.config_manager = config_manager
        self.room_id = room_id
        self.log = log
        self.message_queue = asyncio.Queue()
        self._agent = None

    @property
    def id(self) -> str:
        """Return the Agent's unique ID"""
        return "agent"

    @property
    def name(self) -> str:
        """Return the Agent's display name"""
        return "AI Agent"

    def get_tools(self):
        """Get the Agent's available tools"""
        tools = []
        tools.extend(nb_toolkit)
        tools.extend(jlab_toolkit)
        tools.extend(exec_toolkit)
        return tools

    async def send_message_to_frontend(
        self,
        content: str,
        msg_id: str = None,
        kind: Optional[str] = None,
    ) -> None:
        """Send message to frontend queue"""
        if not msg_id:
            msg_id = f"msg_{int(time() * 1000)}_{hash(content)}"

        message = {
            "type": "message",
            "body": content,
            "sender": "agent",
            "time": int(time() * 1000),
            "id": msg_id
        }
        if kind:
            message["kind"] = kind
        await self.message_queue.put(message)

    async def get_agent(self, model_id: str, model_args: Dict[str, Any], system_prompt: str):
        """Create LangChain AI agent instance"""
        if self._agent is None:
            model = ChatLiteLLM(**model_args, model=model_id, streaming=True)

            self._agent = create_agent(
                model,
                tools=self.get_tools(),
                system_prompt=system_prompt,
            )

        return self._agent

    async def process_message(self, message: Dict[str, Any]) -> None:
        """Process user message and generate AI response"""
        try:
            if not self.config_manager.chat_model:
                await self.send_message_to_frontend(
                    "No chat model is configured.\n\n"
                    "You must set one first in the Jupyter AI settings."
                )
                return

            model_id = self.config_manager.chat_model
            model_args = self.config_manager.chat_model_args or {}
            system_prompt = self.get_system_prompt(model_id, message)

            # Log input
            jupyternaut_logger.log_llm_input(model_id, message.get("sender", "user"), message.get("body", ""))

            agent = await self.get_agent(model_id, model_args, system_prompt)

            context = {
                "thread_id": self.room_id,
                "user_id": message.get("sender", "user")
            }

            # Use updates stream mode by default, fallback to messages if configured
            stream_mode = getattr(self.config_manager, "stream_mode", "updates")

            if stream_mode == "messages":
                response_aiter = create_messages_aiter(
                    agent=agent,
                    message=message,
                    context=context,
                    room_id=self.room_id,
                    logger=jupyternaut_logger,
                )
            else:
                response_aiter = create_updates_aiter(
                    agent=agent,
                    message=message,
                    context=context,
                    room_id=self.room_id,
                    logger=jupyternaut_logger,
                )

            await self.stream_message(response_aiter)

        except Exception as e:
            self.log.error(f"Error processing message: {e}")
            await self.send_message_to_frontend("Sorry, there was an error processing your message.")

    async def stream_message(self, reply_stream: AsyncIterator) -> None:
        """
        Stream message to frontend and save to history
        """
        stream_id = None
        buffer = ""
        
        try:
            async for item in reply_stream:
                if isinstance(item, dict):
                    msg_type = item.get("type")
                    content = item.get("content")
                    
                    if msg_type == "new_message":
                        # Flush previous buffer
                        if stream_id and buffer:
                            ChatHistoryManager.append_message(self.room_id, {
                                "body": buffer,
                                "sender": "agent",
                                "time": int(time() * 1000),
                                "id": stream_id
                            })
                        stream_id = None
                        buffer = ""
                        continue
                        
                    elif msg_type == "complete_message":
                        # Flush previous buffer
                        if stream_id and buffer:
                            ChatHistoryManager.append_message(self.room_id, {
                                "body": buffer,
                                "sender": "agent",
                                "time": int(time() * 1000),
                                "id": stream_id
                            })
                        stream_id = None
                        buffer = ""
                        
                        # Handle complete message (tool call/result)
                        new_id = f"msg_{int(time() * 1000)}_{hash(content)}"
                        kind = item.get("kind") if isinstance(item, dict) else None
                        await self.send_message_to_frontend(content, new_id, kind=kind)
                        ChatHistoryManager.append_message(self.room_id, {
                            "body": content,
                            "sender": "agent",
                            "time": int(time() * 1000),
                            "id": new_id,
                            "kind": kind
                        })
                        continue
                        
                    elif msg_type == "chunk":
                        if not stream_id:
                            stream_id = f"msg_{int(time() * 1000)}"
                            buffer = ""
                        
                        buffer += content
                        # Send chunk to frontend
                        await self.send_message_to_frontend(content, stream_id, kind="assistant")
            
            # End of stream, flush buffer
            if stream_id and buffer:
                ChatHistoryManager.append_message(self.room_id, {
                    "body": buffer,
                    "sender": "agent",
                    "time": int(time() * 1000),
                    "id": stream_id,
                    "kind": "assistant"
                })

        except Exception as e:
            self.log.error(f"Error streaming: {e}")

    def get_system_prompt(self, model_id: str, message: Dict[str, Any]) -> str:
        """Get system prompt for the AI model"""
        context = "" # We could process attachments here if needed
        context = f"User's username is '{message.get('sender', 'user')}'\n\n" + context

        system_msg_args = JupyternautSystemPromptArgs(
            model_id=model_id,
            persona_name=self.name,
            context=context,
        ).model_dump()

        return JUPYTERNAUT_SYSTEM_PROMPT_TEMPLATE.render(**system_msg_args)
