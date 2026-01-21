"""
Chat API handlers for Jupyter AI Lab
"""

import json
import asyncio
import os
from typing import Dict, List, Any

from jupyter_server.base.handlers import APIHandler
import tornado
from tornado import web

from .agent.agent import LabChatAgent
from .chat_history import ChatHistoryManager


class ChatListHandler(APIHandler):
    """Handler for listing chat rooms"""
    
    @tornado.web.authenticated
    async def get(self):
        """List available chat rooms"""
        try:
            chats = ChatHistoryManager.list_chats()
            self.finish(json.dumps(chats))
        except Exception as e:
            self.log.error(f"Error listing chats: {e}")
            self.set_status(500)
            self.finish(json.dumps({"error": str(e)}))


class ChatMessageHandler(APIHandler):
    """Handler for sending chat messages"""

    def initialize(self, agent_instances: Dict[str, LabChatAgent]):
        self.agent_instances = agent_instances

    @tornado.web.authenticated
    async def get(self, room_id):
        """Get message history for the specified room"""
        try:
            messages = ChatHistoryManager.read_history(room_id)
            self.finish(json.dumps(messages))
        except Exception as e:
            self.log.error(f"Error getting messages: {e}")
            self.set_status(500)
            self.finish(json.dumps({"error": str(e)}))

    @tornado.web.authenticated
    async def post(self, room_id):
        """Send a message to the specified room"""
        try:
            data = json.loads(self.request.body)
            message = {
                "body": data.get("body", ""),
                "sender": data.get("sender", "user"),
                "time": data.get("time", 0),
                "id": data.get("id", f"msg_{int(asyncio.get_event_loop().time() * 1000)}")
            }

            # Log the message to terminal as requested
            print(f"\n[Chat Log] Room {room_id} received message: {message['body']}\n")
            self.log.info(f"Chat message in room {room_id}: {message['body']}")

            # Store message in .chat file
            ChatHistoryManager.append_message(room_id, message)

            # Get or create Agent instance for this room
            if room_id not in self.agent_instances:
                config_manager = self.settings.get("agent.config_manager")
                agent = LabChatAgent(
                    config_manager=config_manager,
                    room_id=room_id,
                    log=self.log
                )
                self.agent_instances[room_id] = agent

            agent = self.agent_instances[room_id]

            # Process message asynchronously
            # Pass history to agent if needed, or let agent read it
            asyncio.create_task(agent.process_message(message))

            self.finish(json.dumps({"status": "success"}))

        except Exception as e:
            self.log.error(f"Error sending message: {e}")
            self.set_status(500)
            self.finish(json.dumps({"error": str(e)}))


class ChatStreamHandler(APIHandler):
    """SSE handler for real-time message streaming"""

    def initialize(self, agent_instances: Dict[str, LabChatAgent]):
        self.agent_instances = agent_instances

    @tornado.web.authenticated
    async def get(self, room_id):
        """Subscribe to message stream for the specified room"""
        self.set_header("Content-Type", "text/event-stream")
        self.set_header("Cache-Control", "no-cache")
        self.set_header("Connection", "keep-alive")
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Headers", "Cache-Control")

        try:
            agent = self.agent_instances.get(room_id)
            if not agent:
                config_manager = self.settings.get("agent.config_manager")
                agent = LabChatAgent(
                    config_manager=config_manager,
                    room_id=room_id,
                    log=self.log
                )
                self.agent_instances[room_id] = agent

            while True:
                try:
                    # Wait for message with timeout
                    message = await asyncio.wait_for(
                        agent.message_queue.get(),
                        timeout=1.0
                    )

                    # Send message as SSE event
                    self.write(f"data: {json.dumps(message)}\n\n")
                    await self.flush()

                except asyncio.TimeoutError:
                    # Send heartbeat
                    self.write(": heartbeat\n\n")
                    await self.flush()

        except Exception as e:
            self.log.error(f"Error in stream: {e}")
            if not self._finished:
                self.finish()

