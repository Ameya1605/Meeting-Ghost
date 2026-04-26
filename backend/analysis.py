import os
import json
import logging
import asyncio
from typing import List, Dict, Any
from google import genai
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from dotenv import load_dotenv

# Load environment variables from the .env file in the same directory
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)
    MODEL_ID = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
else:
    logger.warning("GEMINI_API_KEY not found. Analysis engine will be disabled.")
    client = None

SYSTEM_PROMPT = """
You are a high-precision neural meeting assistant. Your task is to analyze meeting transcripts and extract structured commitments and a quick summary.

Extract the following:
1. Summary: A 1-2 sentence high-level summary of the meeting.
2. Action Items: Clear, actionable tasks assigned to someone.
3. Decisions: Key conclusions or agreements reached during the meeting.

Output format MUST be a valid JSON object:
{
  "summary": "Quick overview of the meeting",
  "action_items": [
    {"content": "Description of task", "assigned_to": "Name or 'Unknown'", "priority": "Low/Medium/High"}
  ],
  "decisions": [
    "Description of decision"
  ]
}

If no action items or decisions are found, return empty lists. Be concise, professional, and ghostly precise.
"""

RECAP_PROMPT = """
You are a high-fidelity meeting analyst. Your task is to provide a comprehensive yet concise meeting recap that covers the entire duration of the transcript provided.

The recap should be in Markdown and include:
1. **Executive Summary**: A summary of the meeting's progression, from the opening remarks to the final conclusions. Do not skip the beginning of the meeting.
2. **Key Decisions & Moments**: A bulleted list of all significant agreements, decisions, or changes in topic.
3. **Strategic Next Steps**: A bulleted list of all actionable tasks identified.

Ensure you capture the full context of the meeting, including any transitions or specific mentions at the start of the session.
"""

class AnalysisEngine:
    def __init__(self):
        self.enabled = client is not None

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10),
        retry=retry_if_exception_type(Exception),
        reraise=True
    )
    async def _call_gemini(self, prompt: str) -> str:
        response = await client.aio.models.generate_content(
            model=MODEL_ID,
            contents=prompt
        )
        return response.text.strip()

    async def analyze_transcript(self, transcript_text: str) -> Dict[str, Any]:
        if not self.enabled:
            return {"action_items": [], "decisions": []}

        try:
            logger.info("Starting Gemini transition analysis...")
            prompt = f"{SYSTEM_PROMPT}\n\nTranscript:\n{transcript_text}"
            text = await self._call_gemini(prompt)
            logger.debug(f"Raw Gemini response: {text}")

            # Robust JSON cleaning
            cleaned_text = text
            if "```json" in text:
                cleaned_text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                parts = text.split("```")
                if len(parts) >= 3:
                    cleaned_text = parts[1].strip()
            
            start_idx = cleaned_text.find('{')
            end_idx = cleaned_text.rfind('}')
            
            if start_idx != -1 and end_idx != -1:
                cleaned_text = cleaned_text[start_idx:end_idx+1]
            else:
                logger.warning("No JSON object markers found in Gemini response.")
                return {"action_items": [], "decisions": []}
                
            result = json.loads(cleaned_text)
            if not isinstance(result, dict):
                return {"action_items": [], "decisions": []}
                
            if "action_items" not in result: result["action_items"] = []
            if "decisions" not in result: result["decisions"] = []
            
            return result
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                logger.error("Gemini API Quota Exceeded. Please check your plan at ai.google.dev")
            else:
                logger.error(f"Gemini Analysis Error: {e}")
            return {"action_items": [], "decisions": []}

    async def generate_recap(self, transcript_text: str) -> str:
        if not self.enabled:
            return "Analysis engine disabled."

        try:
            logger.info("Generating Gemini executive recap...")
            prompt = f"{RECAP_PROMPT}\n\nTranscript:\n{transcript_text}"
            text = await self._call_gemini(prompt)
            logger.info("Recap successfully generated.")
            return text
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                logger.error("Gemini API Quota Exceeded. Please check your plan at ai.google.dev")
                return "Ghost Alert: Gemini API Quota Exceeded. Please wait a minute or check your API key at ai.google.dev."
            logger.error(f"Gemini Recap Error: {e}")
            return "Failed to generate recap due to an AI processing error."

analysis_engine = AnalysisEngine()
