
import os
from dotenv import load_dotenv
from google import genai

# Load the API key from the .env file
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY was not found in .env")

# Create a Gemini API client
client = genai.Client(api_key=api_key)

# Send our first prompt
interaction = client.interactions.create(
    model="gemini-3.1-flash-lite",
    input="Explain what an AI resume matcher does in two simple sentences."
)

print("Gemini response:")
print(interaction.output_text)