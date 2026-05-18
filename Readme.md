# Expense Tracker

Log expenses by typing naturally — "spent 450 on lunch and 200 on uber today" — and the app figures out the rest.

## What it does

Type any expense in plain English and it automatically parses the amount, category, and date. Everything shows up in a dashboard with a breakdown chart and running total.

## How it works

A LangChain + Groq LLM pipeline extracts structured data from free-form text. FastAPI handles the backend, SQLite stores the data, and React renders the dashboard with Recharts for the pie chart.

## Tech Stack

- **Backend** — FastAPI + SQLite
- **NLP** — spaCy + LangChain + Groq
- **Frontend** — React + Vite + Recharts

## Running locally

```bash
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn python-dotenv langchain langchain-groq spacy
python -m spacy download en_core_web_sm
uvicorn main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Add a `.env` file:

```
GROQ_API_KEY=your_key_here
```
