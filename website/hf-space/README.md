---
title: Belajar Data Science Backend
emoji: 📊
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: Backend FastAPI IPython Kernel, DuckDB, dan OVHcloud AI RAG
---

# Belajar Data Science & AI Backend (Hugging Face Spaces)

Backend FastAPI resmi untuk platform pribadi Belajar Data Science, SQL, Big Data, Machine Learning, Deep Learning, dan MLOps.

## Endpoint Utama
* `GET /api/health` : Status server, RAM, kernel, dan indeks pengetahuan RAG
* `GET /api/system/diagnostics` : Diagnostik lengkap pustaka Python dan data
* `GET /docs` : Dokumentasi interaktif Swagger UI
* `WS /api/kernel/ws/{session_id}` : Streaming eksekusi IPython kernel real time
* `POST /api/sql/execute` & `POST /api/sql/grade` : SQLite dan DuckDB OLAP Auto Grader
* `POST /api/ai/chat` : Asisten AI gratis OVHcloud dengan RAG 906 chunk materi
