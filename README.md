# 🎫 TicketFlow

### AI-Powered IT Service Desk & Incident Management Platform

<p align="center">
  <strong>Modern AI-Powered Ticket Management System built with Next.js, FastAPI, PostgreSQL, Docker, Groq & ChromaDB.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-green?logo=fastapi" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker" />
  <img src="https://img.shields.io/badge/Groq-API-orange" />
</p>

---

## 🎥 Project Demo

[![Watch Demo](https://img.youtube.com/vi/YOUR_YOUTUBE_VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=YOUR_YOUTUBE_VIDEO_ID)

▶ Click the thumbnail above to watch the full demo.

---

# 🚀 Features

### 🎫 Smart Ticket Management

* Create and manage support tickets
* Ticket lifecycle tracking
* Priority & category management
* SLA monitoring
* Status-based workflows

### 🤖 AI-Powered Features

* Automatic ticket classification
* AI ticket summarization
* Risk analysis and scoring
* Suggested ticket responses
* Intelligent routing recommendations

### 📚 Knowledge Base

* Semantic search using embeddings
* ChromaDB vector storage
* AI-assisted document retrieval
* Internal support documentation

### 👥 User & Role Management

* Admin dashboard
* Support agents
* Employees
* Department-based ticket routing

### 📊 Analytics Dashboard

* Ticket trends
* Resolution metrics
* SLA performance
* Department statistics

---

# 🏗️ Architecture

```text
Frontend (Next.js)
        │
        ▼
Backend API (FastAPI)
        │
 ┌──────┼──────┐
 ▼      ▼      ▼
Postgres Redis ChromaDB
                │
                ▼
          Groq API
```

---

# 🛠️ Tech Stack

### 🖥️ Frontend

* Next.js 16
* React
* TypeScript
* Tailwind CSS

### ⚙️ Backend

* FastAPI
* SQLAlchemy
* Alembic
* PostgreSQL

### 🧠 AI Layer

* Groq API
* ChromaDB
* Sentence Transformers

### 🐳 Infrastructure

* Docker
* Docker Compose
* Redis

---

# 🐳 Docker Deployment

### Clone Repository

```bash
git clone https://github.com/Janviswa/TicketFlow.git
cd TicketFlow
```

### Build Containers

```bash
docker compose build
```

### Start Application

```bash
docker compose up
```

### Run In Background

```bash
docker compose up -d
```

### Stop Containers

```bash
docker compose down
```

---

# 📦 Docker Services

| Service    | Port  |
| ---------- | ----- |
| Frontend   | 3000  |
| Backend    | 8000  |
| PostgreSQL | 5432  |
| Redis      | 6379  |
| Groq API   | -     |

---

# 🌐 Access URLs

### Frontend

```text
http://localhost:3000
```

### Backend API

```text
http://localhost:8000
```

### Swagger Documentation

```text
http://localhost:8000/docs
```

---

# 📁 Project Structure

```text
TicketFlow
│
├── app/
├── components/
├── public/
├── backend/
│   ├── api/
│   ├── models/
│   ├── services/
│   ├── vector_store/
│   └── main.py
│
├── database/
├── docker-compose.yml
├── Dockerfile.frontend
├── README.md
└── .env.example
```

---

# 📚 Knowledge Base

The system includes a vector-powered knowledge base containing:

* Password Reset Guides
* VPN Setup Documentation
* Email Troubleshooting
* Security Policies
* Incident Response Procedures
* AWS & Azure Documentation
* Change Management Guides
* Employee Onboarding Documentation

All documents are embedded and stored in ChromaDB for semantic search and AI retrieval.

---

# 🔒 Environment Variables

```env
POSTGRES_PASSWORD=your_password
REDIS_PASSWORD=your_password
SECRET_KEY=your_secret_key
GROQ_API_KEY=your_api_key
```

---

# ✨ Future Enhancements

* Email-to-Ticket Integration
* Slack Integration
* Microsoft Teams Integration
* Single Sign-On (SSO)
* Real-Time Notifications
* Multi-Tenant Support
* Advanced AI Workflows

---

# 👩‍💻 Author

**Janani V**

B.Tech Artificial Intelligence & Data Science

[![Gmail](https://img.shields.io/badge/Gmail-jananiviswa05@gmail.com-D14836?logo=gmail&logoColor=white)](mailto:jananiviswa05@gmail.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-jananiv05-0077B5?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/jananiv05)
[![GitHub](https://img.shields.io/badge/GitHub-Janviswa-181717?logo=github&logoColor=white)](https://github.com/Janviswa)

---

⭐ If you found this project useful, consider giving it a star.
