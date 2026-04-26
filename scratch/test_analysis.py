import asyncio
import os
import sys

# Add backend to sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from analysis import AnalysisEngine
from dotenv import load_dotenv

# Path to the .env file in the backend directory
env_path = os.path.join(os.path.dirname(__file__), '..', 'backend', '.env')
load_dotenv(env_path)

async def test():
    engine = AnalysisEngine()
    print(f"Engine enabled: {engine.enabled}")
    
    transcript = "S0: Let's drop him. Let's drop him. S0: Alright. Bye. Bye, guys. S0: Bye. S0: I think they're following me. S0: Live coding one zero one part three. Stop typing your prompts."
    
    print("Generating recap...")
    recap = await engine.generate_recap(transcript)
    print(f"Recap:\n{recap}")

if __name__ == "__main__":
    asyncio.run(test())
