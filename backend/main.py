from fastapi import FastAPI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Meeting Ghost Backend")

@app.get("/health")
async def health_check():
    return {"status": "ok"}
