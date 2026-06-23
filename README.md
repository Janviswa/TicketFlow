# TicketFlow – AI-Powered Ticket Management System

## Overview

TicketFlow is an AI-powered ticket management system that automates ticket classification, prioritization, risk assessment, and intelligent routing using Large Language Models (LLMs). The platform helps support teams reduce manual triage effort and improve response efficiency through AI-driven automation.

## Features

* AI-powered ticket classification and department assignment
* Automated risk assessment and priority prediction
* Intelligent ticket routing to the appropriate support team
* Ticket summarization using LLMs
* Sentiment analysis for customer tickets
* RAG-based knowledge retrieval with ChromaDB
* AI-assisted response generation
* Role-based access control (Admin, Agent, Employee)
* Incident management and ticket lifecycle tracking
* Analytics dashboard for monitoring ticket trends

## Tech Stack

### Frontend

* Next.js
* TypeScript
* Tailwind CSS

### Backend

* FastAPI
* Python

### AI & Machine Learning

* Groq (Llama 4 Scout)
* DistilBERT
* LangChain
* ChromaDB

### Database

* PostgreSQL

### DevOps

* Docker
* JWT Authentication

## Architecture

1. User submits a support ticket.
2. AI analyzes the ticket content.
3. DistilBERT performs sentiment analysis.
4. Llama 4 Scout classifies the ticket and predicts risk level.
5. Ticket is automatically routed to the correct department.
6. RAG pipeline retrieves relevant knowledge base information.
7. AI generates summaries and suggested responses.
8. Support teams manage and resolve tickets through the dashboard.

## Key AI Capabilities

* Ticket Classification
* Risk Assessment
* Priority Prediction
* Sentiment Analysis
* Ticket Summarization
* Intelligent Routing
* AI Response Generation
* Retrieval-Augmented Generation (RAG)

## Installation

### Clone Repository

```bash
git clone https://github.com/your-username/ticketflow.git
cd ticketflow
```

### Frontend Setup

```bash
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Environment Variables

Create a `.env` file and configure:

```env
DATABASE_URL=
GROQ_API_KEY=
JWT_SECRET=
CHROMADB_PATH=
```

## Results

* Automated ticket classification and routing
* Reduced manual triage effort by approximately 76%
* Improved ticket assignment accuracy through AI-assisted workflows
* Faster ticket prioritization and response preparation

## Future Enhancements

* SLA breach prediction
* Advanced analytics and forecasting
* Integration with Microsoft Teams and Slack

## Author

Janani V

B.Tech Artificial Intelligence and Data Science
