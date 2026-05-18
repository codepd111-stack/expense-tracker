from dotenv import load_dotenv
load_dotenv()

import spacy
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage
from datetime import datetime
import os, json, re

nlp = spacy.load("en_core_web_sm")

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile"
)

categories = ["food (includes groceries)", "transport", "shopping", "entertainment", "utilities", "health", "education", "other"]

def parse_expense(text):
    today = datetime.now().strftime("%Y-%m-%d")
    prompt = f"""Extract expenses from: "{text}"

Return ONLY a JSON array with fields: amount, description, category (from: {", ".join(categories)}), date (default {today}).
Example: [{{"amount": 450, "description": "lunch", "category": "food", "date": "{today}"}}]
If nothing found return []. No extra text."""

    res = llm.invoke([HumanMessage(content=prompt)]).content

    try:
        cleaned = re.sub(r"```json|```", "", res).strip()
        result = json.loads(cleaned)
        return result if isinstance(result, list) else []
    except:
        return []