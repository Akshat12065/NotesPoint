# NotesPoint Frontend

Built following **Sheriyans Coding School** style — Vite + React, plain JSX components, inline styles + Tailwind utility classes.

## Project Structure

```
frontend/
├── index.html
├── vite.config.js        ← Vite dev server with /api proxy to backend
├── src/
│   ├── main.jsx
│   ├── App.jsx            ← Root component, routing state
│   ├── api.js             ← All API calls (fetch-based, /api/v1)
│   ├── index.css          ← Tailwind + custom design tokens
│   ├── components/
│   │   ├── AppHeader.jsx
│   │   ├── AppFooter.jsx
│   │   ├── BuyerNoteCard.jsx
│   │   ├── DashboardMetric.jsx
│   │   ├── FormField.jsx
│   │   ├── PageShell.jsx
│   │   ├── RoleButton.jsx
│   │   ├── SelectField.jsx
│   │   └── Stat.jsx
│   └── pages/
│       ├── AuthPage.jsx
│       ├── BuyerDashboard.jsx
│       ├── BuyerCart.jsx
│       ├── SellerDashboard.jsx
│       └── PaymentPage.jsx
└── package.json
```

## Setup

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`. Make sure the backend is running at `:5000`.
