import os
from google import genai
from dotenv import load_dotenv

# Path to the .env file in the backend directory
dotenv_path = os.path.join(os.path.dirname(__file__), '..', 'backend', '.env')
load_dotenv(dotenv_path)

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

try:
    print("Testing gemini-flash-latest...")
    response = client.models.generate_content(
        model="gemini-flash-latest",
        contents="Hello"
    )
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
