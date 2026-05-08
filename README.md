# MediCare — Hospital Management System (Full Stack)

## Project Structure

```
.
├── server.js                        ← Node.js REST API backend (no dependencies)
├── db.json                          ← JSON database (auto-updated on every change)
└── hospital-management-system.html  ← Frontend (connects to backend via fetch API)
```

---

## How to Run

### Step 1 — Start the Backend
```bash
cd hospital-backend
node server.js
```
You'll see:
```
✅  MediCare Backend running at http://localhost:3000
```

### Step 2 — Open the Frontend
Open `hospital-management-system.html` in your browser.
*(Just double-click it, or serve with any static server)*

> ⚠️ The frontend calls `http://localhost:3000/api` — keep the server running in the background.

---

## REST API Endpoints

| Method | Endpoint                    | Description                    |
|--------|-----------------------------|--------------------------------|
| GET    | `/api/stats`                | Dashboard stats                |
| GET    | `/api/patients`             | List patients (supports ?search=) |
| POST   | `/api/patients`             | Add patient                    |
| GET    | `/api/patients/:id`         | Get one patient                |
| PUT    | `/api/patients/:id`         | Update patient                 |
| DELETE | `/api/patients/:id`         | Delete patient                 |
| GET    | `/api/doctors`              | List doctors                   |
| POST   | `/api/doctors`              | Add doctor                     |
| PUT    | `/api/doctors/:id`          | Update doctor                  |
| DELETE | `/api/doctors/:id`          | Delete doctor                  |
| GET    | `/api/appointments`         | List appointments              |
| POST   | `/api/appointments`         | Book appointment               |
| PUT    | `/api/appointments/:id`     | Update / cancel appointment    |
| DELETE | `/api/appointments/:id`     | Delete appointment             |
| GET    | `/api/medicines`            | List medicines                 |
| POST   | `/api/medicines`            | Add medicine                   |
| PUT    | `/api/medicines/:id`        | Update stock / details         |
| DELETE | `/api/medicines/:id`        | Remove medicine                |
| GET    | `/api/invoices`             | List invoices                  |
| POST   | `/api/invoices`             | Create invoice                 |
| PUT    | `/api/invoices/:inv`        | Update invoice status          |

---

## Features Connected to Backend

| Feature              | Backend |
|----------------------|---------|
| Dashboard stats      | ✅ Live from API |
| Patient list/search  | ✅ API-driven |
| Add patient          | ✅ Saves to db.json |
| Delete patient       | ✅ Removes from db.json |
| Doctor list/search   | ✅ API-driven |
| Add doctor           | ✅ Saves to db.json |
| Appointments list    | ✅ API-driven |
| Book appointment     | ✅ Saves to db.json |
| Cancel appointment   | ✅ Updates status |
| Medicine inventory   | ✅ API-driven |
| Add medicine         | ✅ Saves to db.json |
| Billing/Invoices     | ✅ API-driven |
| Wards grid           | 🔶 Static (no bed API yet) |
| Reports page         | 🔶 Static summaries |

---

## Data Persistence
All data lives in `db.json`. It persists across server restarts.
No database installation required — pure Node.js.

---

## Upgrading to a Real Database (Optional)
To swap `db.json` for PostgreSQL or MySQL, replace the `readDB()` / `writeDB()` functions
in `server.js` with your DB driver calls. The route handlers stay the same.
