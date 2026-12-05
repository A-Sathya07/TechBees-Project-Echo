import os
from dotenv import load_dotenv
from adaption import Adaption

load_dotenv()

API_KEY = os.getenv("API_KEY")

if not API_KEY:
    raise RuntimeError("API_KEY is not loaded in the .env file")

client = Adaption(api_key=API_KEY)

def generate_answer(question, context):
    prompt = f"""
You are the "Third Brain" of the company — an AI Organizational Memory Assistant. 
Your job is to help employees retrieve forgotten knowledge and understand past decisions.

GUIDELINES FOR YOUR ANSWER:
1. Act like a helpful, concise coworker talking to a teammate. 
2. Keep your answer brief and straight to the point (maximum 3 sentences or a short bulleted list).
3. If the context shows a past solution or fix (like a code snippet), just give the solution directly.
4. Do not write long essays. Do not say "Based on the provided context...".
5. Always include the source document name if you use information from it.
6. If the answer is not in the context, just say: "I couldn't find that information in our documents."

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""

    try:
        # Call Adaption API using DeepSeek
        response = client.responses.create(
            model="deepseek-v4-flash",
            input=prompt
        )
        
        return response.output_text
        
    except Exception as e:
        print("ADAPTION GENERATION ERROR:", repr(e))
        return "I encountered an error while searching our organizational memory."