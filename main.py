from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from database import init_db, add_expense, get_all, get_summary, delete_expense
from parser import parse_expense

load_dotenv()
init_db()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ExpenseInput(BaseModel):
    text: str

@app.post("/parse")
def parse(input: ExpenseInput):
    if not input.text.strip():
        raise HTTPException(status_code=400, detail="text is empty")
    expenses = parse_expense(input.text)
    if not expenses:
        raise HTTPException(status_code=422, detail="couldn't find any expenses in that")
    for e in expenses:
        add_expense(e["amount"], e["category"], e["description"], e["date"])
    return {"parsed": expenses, "count": len(expenses)}

@app.get("/expenses")
def expenses():
    return get_all()

@app.get("/summary")
def summary():
    return get_summary()

@app.delete("/expenses/{id}")
def delete(id: int):
    delete_expense(id)
    return {"deleted": id}

@app.get("/health")
def health():
    return {"status": "ok"}