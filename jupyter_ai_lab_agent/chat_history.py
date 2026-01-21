import os
import json
from typing import List, Dict, Any


class ChatHistoryManager:
    """Manager for reading and writing chat history to .chat files"""

    @staticmethod
    def get_chat_file_path(room_id: str) -> str:
        """Get the file path for a chat room"""
        # Store in project_root/.chat/
        # Calculate project root relative to this file
        # current: .../jupyter-ai-lab/jupyter-ai-lab-agent/jupyter_ai_lab_agent/chat_history.py
        # root: .../JuServer
        project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        base_dir = os.path.join(project_root, ".chat")
        
        try:
            os.makedirs(base_dir, exist_ok=True)
        except Exception:
            # Fallback to current working directory if permission denied or path issue
            base_dir = os.path.join(os.getcwd(), ".chat")
            os.makedirs(base_dir, exist_ok=True)
            
        return os.path.join(base_dir, f"{room_id}.chat")

    @staticmethod
    def read_history(room_id: str) -> List[Dict[str, Any]]:
        """Read chat history from file"""
        file_path = ChatHistoryManager.get_chat_file_path(room_id)
        if not os.path.exists(file_path):
            return []

        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    return data
                if isinstance(data, dict):
                    messages = data.get("messages", [])
                    if isinstance(messages, list):
                        return messages
                return []
        except Exception:
            return []

    @staticmethod
    def normalize_message(message: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize message shape to match Jupyter Chat .chat file schema."""
        normalized: Dict[str, Any] = dict(message or {})

        if "type" not in normalized:
            normalized["type"] = "msg"

        if "raw_time" not in normalized:
            normalized["raw_time"] = False

        mentions = normalized.get("mentions")
        if mentions is None:
            normalized["mentions"] = []

        time_value = normalized.get("time")
        if isinstance(time_value, (int, float)):
            if time_value > 1_000_000_000_000:
                normalized["time"] = time_value / 1000
        elif time_value is None:
            normalized["time"] = 0

        if "id" not in normalized:
            normalized["id"] = f"msg_{int(os.times().elapsed * 1000)}"

        if "sender" not in normalized:
            normalized["sender"] = "user"

        if "body" not in normalized:
            normalized["body"] = ""

        return normalized

    @staticmethod
    def append_message(room_id: str, message: Dict[str, Any]):
        """Append a message to the chat file"""
        file_path = ChatHistoryManager.get_chat_file_path(room_id)

        # Read existing
        messages = ChatHistoryManager.read_history(room_id)
        messages.append(ChatHistoryManager.normalize_message(message))

        # Write back
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump({"messages": messages}, f, ensure_ascii=False, indent=2)

    @staticmethod
    def list_chats() -> List[str]:
        """List all chat room IDs"""
        # Calculate project root relative to this file
        project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        base_dir = os.path.join(project_root, ".chat")
        
        if not os.path.exists(base_dir):
            # Fallback
            base_dir = os.path.join(os.getcwd(), ".chat")
        
        if not os.path.exists(base_dir):
            return []
            
        try:
            files = [f for f in os.listdir(base_dir) if f.endswith(".chat")]
            # Return room_ids (filename without extension)
            return [os.path.splitext(f)[0] for f in files]
        except Exception:
            return []
