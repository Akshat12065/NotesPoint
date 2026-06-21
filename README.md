# NotesPoint — Notes Marketplace

A full-stack notes marketplace with:
- **Backend** — chai-aur-code style (MVC: controllers, routes, models, middlewares, utils)
- **Frontend** — Sheriyans coding school style Vite + React

---

## Project Structure

```
notespoint/
├── backend/          ← Express + MongoDB (chai-aur-code style)
└── frontend/         ← Vite + React (Sheriyans style)
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
# Copy .env.example to .env and fill in your values
cp .env.example .env
npm run dev
```

Server runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`  
Vite proxies all `/api` calls to `http://localhost:5000`

---

## Demo Credentials

| Role   | Email                    | Password         |
|--------|--------------------------|------------------|
| Buyer  | buyer@notespoint.com     | Buyer@Notes2026  |
| Seller | seller@notespoint.com    | Seller@Notes2026 |
