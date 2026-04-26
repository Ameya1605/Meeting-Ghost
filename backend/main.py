import os
import json
import asyncio
import logging
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import redis.asyncio as redis
from dotenv import load_dotenv

# Load environment variables from the .env file in the same directory
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

from deepgram import (
    DeepgramClient,
    LiveTranscriptionEvents,
    LiveOptions,
)
from database import init_db, AsyncSessionLocal, Meeting, Transcript as DBTranscript, ActionItem, Decision
from sqlalchemy import select, func
from analysis import analysis_engine
import datetime
import httpx


def get_transcript_text(result) -> str:
    """Extract transcript text from a Deepgram result (object or dict)."""
    try:
        if hasattr(result, 'channel'):
            alts = result.channel.alternatives
            if alts and len(alts) > 0:
                return alts[0].transcript.strip()
        elif isinstance(result, dict):
            alts = result.get('channel', {}).get('alternatives', [])
            if alts:
                return alts[0].get('transcript', '').strip()
    except Exception:
        pass
    return ""

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


load_dotenv()

app = FastAPI(title="Meeting Ghost Backend")

# CORS for extension development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
SLACK_TOKEN = os.getenv("SLACK_TOKEN")
SLACK_CHANNEL_NAME = os.getenv("SLACK_CHANNEL_NAME", "#meeting-ghost")

# Session Store (Redis with In-Memory fallback)
class SessionStore:
    def __init__(self):
        self.use_redis = False
        self.redis = None
        self.local_store = {}
        self.event_queues: Dict[str, List[asyncio.Queue]] = {}
        
    async def connect(self):
        try:
            self.redis = redis.from_url(REDIS_URL, decode_responses=True)
            await self.redis.ping()
            self.use_redis = True
            logger.info("Connected to Redis")
        except Exception as e:
            logger.warning(f"Failed to connect to Redis, using in-memory store: {e}")
            self.use_redis = False

    async def hset(self, name: str, mapping: Dict[str, Any]):
        if self.use_redis:
            await self.redis.hset(name, mapping=mapping)
            await self.redis.expire(name, 14400) # 4 hours TTL
        else:
            if name not in self.local_store:
                self.local_store[name] = {}
            self.local_store[name].update(mapping)

    async def hgetall(self, name: str):
        if self.use_redis:
            return await self.redis.hgetall(name)
        return self.local_store.get(name, {})

    async def broadcast_event(self, session_id: str, event: Dict[str, Any]):
        """Internal broadcast to connected event WebSockets"""
        if session_id in self.event_queues:
            for queue in self.event_queues[session_id]:
                await queue.put(event)
        
        # If redis is available, we also publish to a channel
        if self.use_redis:
            await self.redis.publish(f"events:{session_id}", json.dumps(event))

    async def append_transcript(self, session_id: str, segment: Dict[str, Any]):
        """Store a transcript segment in the session's list"""
        key = f"transcript:{session_id}"
        data = json.dumps(segment)
        if self.use_redis:
            await self.redis.rpush(key, data)
            await self.redis.expire(key, 86400) # 24 hours persistence
            # Also keep track of session IDs in a global set
            await self.redis.sadd("sessions", session_id)
        else:
            if key not in self.local_store:
                self.local_store[key] = []
            self.local_store[key].append(data)
            if "sessions" not in self.local_store:
                self.local_store["sessions"] = set()
            self.local_store["sessions"].add(session_id)

    async def get_transcript(self, session_id: str) -> List[Dict[str, Any]]:
        """Retrieve the full transcript for a session"""
        key = f"transcript:{session_id}"
        if self.use_redis:
            items = await self.redis.lrange(key, 0, -1)
        else:
            items = self.local_store.get(key, [])
        return [json.loads(item) for item in items]

    async def list_sessions(self) -> List[str]:
        """List all active/recent session IDs"""
        if self.use_redis:
            return list(await self.redis.smembers("sessions"))
        return list(self.local_store.get("sessions", []))


store = SessionStore()

# Deepgram Client
dg_client = DeepgramClient(api_key=DEEPGRAM_API_KEY) if DEEPGRAM_API_KEY else None
active_dg_connections = {}
speaker_names = {} # Simple in-memory map for session speaker nicknames

@app.on_event("startup")
async def startup_event():
    await store.connect()
    await init_db()
    if not DEEPGRAM_API_KEY:
        logger.warning("DEEPGRAM_API_KEY not found. Transcription will be disabled.")

@app.get("/sessions")
async def list_sessions():
    async with AsyncSessionLocal() as db:
        # Use subqueries for counts to avoid cartesian product issues with multiple joins
        transcript_sub = select(
            DBTranscript.meeting_id, 
            func.count(DBTranscript.id).label("t_count")
        ).group_by(DBTranscript.meeting_id).subquery()
        
        action_sub = select(
            ActionItem.meeting_id, 
            func.count(ActionItem.id).label("a_count")
        ).group_by(ActionItem.meeting_id).subquery()

        stmt = select(
            Meeting, 
            transcript_sub.c.t_count, 
            action_sub.c.a_count
        ).outerjoin(transcript_sub, Meeting.id == transcript_sub.c.meeting_id)\
         .outerjoin(action_sub, Meeting.id == action_sub.c.meeting_id)\
         .order_by(Meeting.started_at.desc())
        
        result = await db.execute(stmt)
        meetings_with_counts = result.all()
        
        return [
            {
                "id": m[0].id,
                "status": m[0].status,
                "started_at": m[0].started_at.isoformat() + "Z" if m[0].started_at else None,
                "ended_at": m[0].ended_at.isoformat() + "Z" if m[0].ended_at else None,
                "recap": m[0].recap,
                "transcript_count": m[1] or 0,
                "action_item_count": m[2] or 0
            } for m in meetings_with_counts
        ]

@app.get("/session/{session_id}/transcript")
async def get_session_history(session_id: str):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(DBTranscript).where(DBTranscript.meeting_id == session_id).order_by(DBTranscript.timestamp.asc()))
        transcripts = result.scalars().all()
        return {
            "session_id": session_id,
            "transcript": [
                {
                    "speaker": t.speaker,
                    "text": t.text,
                    "timestamp": t.timestamp.isoformat() if t.timestamp else None
                } for t in transcripts
            ]
        }

@app.get("/session/{session_id}/recap")
async def get_session_recap(session_id: str):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Meeting).where(Meeting.id == session_id))
        meeting = result.scalar_one_or_none()
        if not meeting:
            raise HTTPException(status_code=404, detail="Meeting not found")
        return {"session_id": session_id, "recap": meeting.recap}

@app.get("/session/{session_id}/insights")
async def get_session_insights(session_id: str):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(ActionItem).where(ActionItem.meeting_id == session_id).order_by(ActionItem.created_at.desc()))
        insights = result.scalars().all()
        return {
            "session_id": session_id, 
            "insights": [
                {
                    "id": i.id,
                    "content": i.content,
                    "assigned_to": i.assigned_to,
                    "priority": i.priority,
                    "status": i.status
                } for i in insights
            ]
        }

@app.get("/session/{session_id}/decisions")
async def get_session_decisions(session_id: str):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Decision).where(Decision.meeting_id == session_id).order_by(Decision.created_at.desc()))
        decisions = result.scalars().all()
        return {
            "session_id": session_id,
            "decisions": [
                {
                    "id": d.id,
                    "content": d.content,
                    "created_at": d.created_at.isoformat() if d.created_at else None
                } for d in decisions
            ]
        }

async def trigger_gemini_analysis(session_id: str):
    """Fetch transcript, analyze with Gemini, and save results."""
    logger.info(f"Triggering Gemini analysis for {session_id}")
    
    # Reduced delay, just enough to ensure last DB writes finish
    await asyncio.sleep(0.5)
    
    async with AsyncSessionLocal() as db:
        # Get full transcript
        result = await db.execute(select(DBTranscript).where(DBTranscript.meeting_id == session_id).order_by(DBTranscript.timestamp.asc()))
        transcripts = result.scalars().all()
        full_text = " ".join([t.text for t in transcripts])
        
        if len(full_text.split()) < 10: # Minimum 10 words for analysis
            logger.warning(f"Transcript too short ({len(full_text.split())} words) for {session_id}, skipping analysis.")
            return

        # Parallelize analysis and recap generation
        logger.info(f"Starting parallel AI processing for {session_id}...")
        try:
            analysis_task, recap_task = await asyncio.gather(
                analysis_engine.analyze_transcript(full_text),
                analysis_engine.generate_recap(full_text),
                return_exceptions=True
            )
            
            # Handle potential exceptions from gather
            analysis = analysis_task if not isinstance(analysis_task, Exception) else {"action_items": [], "decisions": []}
            recap = recap_task if not isinstance(recap_task, Exception) else "AI processing failed for recap."
            
            if isinstance(analysis_task, Exception):
                logger.error(f"Analysis task failed: {analysis_task}")
            if isinstance(recap_task, Exception):
                logger.error(f"Recap task failed: {recap_task}")

            # Save Action Items
            for item in analysis.get("action_items", []):
                db_item = ActionItem(
                    meeting_id=session_id,
                    content=item["content"],
                    assigned_to=item.get("assigned_to", "Unknown"),
                    priority=item.get("priority", "Medium")
                )
                db.add(db_item)
            
            # Save Decisions
            for content in analysis.get("decisions", []):
                db_decision = Decision(
                    meeting_id=session_id,
                    content=content
                )
                db.add(db_decision)
                
            # Update meeting recap
            meeting_result = await db.execute(select(Meeting).where(Meeting.id == session_id))
            meeting = meeting_result.scalar_one_or_none()
            if meeting:
                meeting.recap = recap
                
            await db.commit()
            logger.info(f"Gemini analysis and recap committed for {session_id}")
            
            # Broadcast that insights are ready
            await store.broadcast_event(session_id, {
                "type": "insights_ready",
                "count": len(analysis.get("action_items", [])) + len(analysis.get("decisions", []))
            })
        except Exception as e:
            logger.error(f"Fatal Error in trigger_gemini_analysis: {e}")
        logger.info(f"Analysis complete for {session_id}")

# Duplicate /decisions route removed — already defined above at line 194

@app.post("/session/{session_id}/sync/slack")
async def sync_to_slack(session_id: str):
    if not SLACK_TOKEN:
        raise HTTPException(status_code=400, detail="SLACK_TOKEN not configured in .env")
    
    async with httpx.AsyncClient(timeout=15.0) as client:
        headers = {"Authorization": f"Bearer {SLACK_TOKEN}"}
        target_name = SLACK_CHANNEL_NAME.lstrip("#")
        channel_id = None
        
        try:
            # 1. Find the channel ID with pagination support
            cursor = None
            while True:
                params = {
                    "types": "public_channel,private_channel",
                    "limit": 1000
                }
                if cursor:
                    params["cursor"] = cursor
                    
                list_response = await client.get(
                    "https://slack.com/api/conversations.list", 
                    headers=headers,
                    params=params
                )
                list_data = list_response.json()
                
                if not list_data.get("ok"):
                    error_msg = list_data.get('error', 'unknown_error')
                    logger.error(f"Slack API error (list): {error_msg}")
                    raise HTTPException(status_code=400, detail=f"Slack Error: {error_msg}")
                
                for channel in list_data.get("channels", []):
                    if channel["name"] == target_name:
                        channel_id = channel["id"]
                        break
                
                if channel_id:
                    break
                
                cursor = list_data.get("response_metadata", {}).get("next_cursor")
                if not cursor:
                    break
            
            if not channel_id:
                logger.error(f"Slack channel {SLACK_CHANNEL_NAME} not found or bot not invited")
                raise HTTPException(
                    status_code=404, 
                    detail=f"Channel {SLACK_CHANNEL_NAME} not found. Ensure the bot is invited to the channel if it is private."
                )

            # 2. Get action items from DB
            async with AsyncSessionLocal() as db:
                result = await db.execute(select(ActionItem).where(ActionItem.meeting_id == session_id))
                items = result.scalars().all()
                if not items:
                    return {"status": "skipped", "message": "No action items found for this session yet. Wait for AI analysis to complete."}

                # 3. Format & Post
                blocks = [
                    {
                        "type": "header",
                        "text": {"type": "plain_text", "text": "👻 Meeting Ghost Intelligence"}
                    },
                    {
                        "type": "section",
                        "text": {"type": "mrkdwn", "text": f"*Session ID:* `{session_id.split('-')[0]}`"}
                    },
                    {"type": "divider"}
                ]
                
                for item in items:
                    priority_emoji = "🔴" if item.priority == "High" else "🟡" if item.priority == "Medium" else "⚪"
                    blocks.append({
                        "type": "section",
                        "text": {
                            "type": "mrkdwn", 
                            "text": f"{priority_emoji} *{item.content}*\n_Assigned to: {item.assigned_to or 'General'}_"
                        }
                    })

                post_response = await client.post(
                    "https://slack.com/api/chat.postMessage",
                    headers=headers,
                    json={
                        "channel": channel_id,
                        "blocks": blocks,
                        "text": f"Meeting Ghost: {len(items)} action items extracted."
                    }
                )
                post_data = post_response.json()
                
                if not post_data.get("ok"):
                    logger.error(f"Slack API error (post): {post_data.get('error')}")
                    raise HTTPException(status_code=400, detail=f"Slack Post Error: {post_data.get('error')}")

                return {"status": "success", "channel": SLACK_CHANNEL_NAME, "synced_count": len(items)}

        except httpx.RequestError as e:
            logger.error(f"Slack connection error: {e}")
            raise HTTPException(status_code=500, detail="Could not connect to Slack API")

@app.get("/health")
async def health_check():
    return {
        "status": "ok", 
        "redis": store.use_redis,
        "deepgram": dg_client is not None
    }




@app.websocket("/ws/audio/{session_id}")
async def websocket_audio_endpoint(websocket: WebSocket, session_id: str):
    if session_id == "null":
        logger.error("Audio connection rejected: session_id is 'null'")
        await websocket.close(code=4000, reason="Invalid session ID")
        return

    await websocket.accept()
    logger.info(f"Audio connected for session: {session_id}")
    
    if not dg_client:
        logger.error("Deepgram client not initialized")
        await websocket.close(code=1011, reason="Deepgram not configured")
        return

    dg_connection = None
    session_ended = False

    try:
        # Use the async live transcription API
        dg_connection = dg_client.listen.asynclive.v("1")

        async def on_message(self_dg, result, **kwargs):
            try:
                sentence = get_transcript_text(result)
                if not sentence:
                    return
                
                logger.info(f"Transcript received: {sentence[:50]}...")
                
                speaker = None
                try:
                    if hasattr(result, 'channel'):
                        alts = result.channel.alternatives
                        if alts and len(alts) > 0:
                            words = getattr(alts[0], 'words', [])
                            if words and len(words) > 0:
                                speaker = getattr(words[0], 'speaker', None)
                    elif isinstance(result, dict):
                        words = result.get('channel', {}).get('alternatives', [{}])[0].get('words', [])
                        if words:
                            speaker = words[0].get('speaker')
                except Exception:
                    pass

                is_final = True
                try:
                    is_final = result.is_final if hasattr(result, 'is_final') else result.get('is_final', True)
                except Exception:
                    pass

                event = {
                    "type": "transcript",
                    "text": sentence,
                    "is_final": is_final,
                    "speaker": speaker
                }
                
                if is_final:
                    await store.append_transcript(session_id, event)
                    
                    async with AsyncSessionLocal() as db:
                        db_transcript = DBTranscript(
                            meeting_id=session_id,
                            text=sentence,
                            speaker=str(speaker) if speaker is not None else None,
                            is_final=1
                        )
                        db.add(db_transcript)
                        await db.commit()

                await store.broadcast_event(session_id, event)
            except Exception as e:
                logger.error(f"Error in Deepgram callback: {e}", exc_info=True)

        async def on_error(self_dg, error, **kwargs):
            logger.error(f"Deepgram Error for {session_id}: {error}")

        dg_connection.on(LiveTranscriptionEvents.Transcript, on_message)
        dg_connection.on(LiveTranscriptionEvents.Error, on_error)

        options = LiveOptions(
            model="nova-2",
            smart_format=True,
            encoding="linear16",
            channels=1,
            sample_rate=16000,
            interim_results=True,
            diarize=True,
        )

        if not await dg_connection.start(options):
            logger.error("Failed to start Deepgram connection")
            await websocket.close(code=1011, reason="Deepgram connection failed")
            return

        active_dg_connections[session_id] = dg_connection
        logger.info(f"Deepgram async stream connected for {session_id}")

        last_heartbeat = datetime.datetime.now()

        # Main WebSocket Loop
        while True:
            data = await websocket.receive()
            
            # KeepAlive pulse
            now = datetime.datetime.now()
            if (now - last_heartbeat).total_seconds() > 10:
                try:
                    await dg_connection.keep_alive()
                    last_heartbeat = now
                except Exception:
                    pass

            if "bytes" in data:
                await dg_connection.send(data["bytes"])
            
            elif "text" in data:
                try:
                    msg = json.loads(data["text"])
                    msg_type = msg.get("type")
                    
                    if msg_type == "session_start":
                        await store.hset(f"session:{session_id}", {
                            "status": "active",
                            "started_at": msg.get("metadata", {}).get("timestamp", 0),
                        })

                        # Save meeting to DB (Idempotent)
                        async with AsyncSessionLocal() as db:
                            result = await db.execute(select(Meeting).where(Meeting.id == session_id))
                            existing = result.scalar_one_or_none()
                            if not existing:
                                meeting = Meeting(
                                    id=session_id, 
                                    status="active",
                                    started_at=datetime.datetime.utcnow()
                                )
                                db.add(meeting)
                                await db.commit()
                                logger.info(f"New session created: {session_id}")
                            else:
                                logger.info(f"Session rejoined: {session_id}")
                        
                    elif msg_type == "session_end":
                        logger.info(f"Session end received for {session_id}")
                        session_ended = True
                        await store.hset(f"session:{session_id}", {"status": "ended"})
                        
                        # Update meeting in DB
                        async with AsyncSessionLocal() as db:
                            result = await db.execute(select(Meeting).where(Meeting.id == session_id))
                            meeting = result.scalar_one_or_none()
                            if meeting:
                                meeting.status = "ended"
                                meeting.ended_at = datetime.datetime.utcnow()
                                await db.commit()
                        
                        # Trigger background analysis
                        asyncio.create_task(trigger_gemini_analysis(session_id))
                        break
                except Exception as e:
                    logger.error(f"Error processing text msg: {e}")
                    
    except WebSocketDisconnect:
        logger.info(f"Audio WebSocket disconnected: {session_id}")
        # If disconnected without session_end, still trigger analysis
        if not session_ended:
            async with AsyncSessionLocal() as db:
                result = await db.execute(select(Meeting).where(Meeting.id == session_id))
                meeting = result.scalar_one_or_none()
                if meeting and meeting.status == "active":
                    meeting.status = "ended"
                    meeting.ended_at = datetime.datetime.utcnow()
                    await db.commit()
            asyncio.create_task(trigger_gemini_analysis(session_id))
    except Exception as e:
        logger.error(f"Unexpected error in audio WS for {session_id}: {e}", exc_info=True)
    finally:
        if session_id in active_dg_connections:
            try:
                await active_dg_connections[session_id].finish()
            except Exception:
                pass
            del active_dg_connections[session_id]
        await store.hset(f"session:{session_id}", {"status": "inactive"})

@app.websocket("/ws/events/{session_id}")
async def websocket_events_endpoint(websocket: WebSocket, session_id: str):
    await websocket.accept()
    logger.info(f"UI connected to events for session: {session_id}")
    
    queue = asyncio.Queue()
    if session_id not in store.event_queues:
        store.event_queues[session_id] = []
    store.event_queues[session_id].append(queue)
    
    try:
        # Initial status event
        session_data = await store.hgetall(f"session:{session_id}")
        await websocket.send_json({"type": "status", "data": session_data})
        
        while True:
            # Wait for events from the queue (put there by audio handler or others)
            # Use wait_for to allow for heartbeat
            try:
                event = await asyncio.wait_for(queue.get(), timeout=20.0)
                await websocket.send_json(event)
            except asyncio.TimeoutError:
                await websocket.send_json({"type": "ping"})
                
    except WebSocketDisconnect:
        logger.info(f"UI Event WebSocket disconnected: {session_id}")
    finally:
        if session_id in store.event_queues:
            store.event_queues[session_id].remove(queue)
            if not store.event_queues[session_id]:
                del store.event_queues[session_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
