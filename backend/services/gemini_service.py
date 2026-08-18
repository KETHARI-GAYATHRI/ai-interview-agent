import os
import json
from typing import Optional, Dict, Any
from dotenv import load_dotenv

load_dotenv()

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.model_name = "gemini-3.7-flash"
        self._client = None

    def _get_client(self):
        if not self._client and self.api_key:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
            except Exception as e:
                print(f"[GeminiService] SDK init error: {e}")
        return self._client

    def generate_json(self, prompt: str) -> Optional[Dict[str, Any]]:
        client = self._get_client()
        if not client:
            return None

        try:
            response = client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                }
            )
            if response.text:
                return json.loads(response.text)
        except Exception as e:
            print(f"[GeminiService] generate_json failed: {e}")
        return None

gemini_service = GeminiService()
