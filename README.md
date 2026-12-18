# Spendwise

A clean, lightweight MERN expense tracker built to answer one everyday question: **where is your money going?** Log expenses, filter them in real time, and view an instant spending breakdown by category.

---

## Features

- **Full CRUD Management** — Add, edit, and delete expenses (title, amount in ₹, category, date, and optional note).
- **Search & Filtering** — Search by title and filter simultaneously by category and date range.
- **Live Spending Summary** — Real-time total spent and per-category breakdown computed in MongoDB via an aggregation pipeline.
- **Dual-Layer Validation** — Client-side and server-side validation with clear, field-level error messages.
- **Resilient Error Handling** — Graceful UI states for empty lists, server errors, and an unreachable API.

---

## Tech Stack

| Layer          | Technologies              |
| :------------- | :------------------------ |
| **Database**   | MongoDB, Mongoose         |
| **Backend**    | Node.js, Express.js       |
| **Frontend**   | React 18, Vite            |
| **Testing**    | Jest, Supertest           |
| **AI Tooling** | Code0 (VS Code Extension) |

---

## Architecture

```text
spendwise/
├── server/
│   ├── src/
│   │   ├── index.js              # Entry point: connect DB & start server
│   │   ├── app.js                # Express app (middleware & routes)
│   │   ├── config/db.js          # MongoDB connection
│   │   ├── models/Expense.js     # Mongoose schema
│   │   ├── routes/               # URL -> controller mapping
│   │   ├── controllers/          # Request handling & queries
│   │   └── middleware/           # Validation, 404 & central error handling
│   └── tests/expense.test.js     # API test suite (18 tests)
└── client/
    └── src/
        ├── App.jsx               # State management & data loading
        ├── api.js                # Fetch wrapper & currency/date formatting
        └── components/           # ExpenseForm, ExpenseList, Filters, Summary
```

**Request Flow:**
`React Component` → `api.js` → `Express Route` → `Validation Middleware` → `Controller` → `Mongoose` → `MongoDB`

Any error raised along the pipeline is caught by a single centralized `errorHandler` middleware that returns consistent JSON responses.

---

## API Reference

| Method   | Endpoint                                    | Description                                                 |
| :------- | :------------------------------------------ | :---------------------------------------------------------- |
| `GET`    | `/api/health`                               | Health check                                                |
| `GET`    | `/api/expenses?category=&search=&from=&to=` | List expenses (newest first)                                |
| `GET`    | `/api/expenses/summary`                     | Total spent and per-category totals (supports same filters) |
| `POST`   | `/api/expenses`                             | Create a new expense                                        |
| `PUT`    | `/api/expenses/:id`                         | Update an existing expense                                  |
| `DELETE` | `/api/expenses/:id`                         | Delete an expense                                           |

### Error Response Format

All error responses follow a standard JSON structure with status codes `400` (validation error), `404` (not found), or `500` (server error):

```json
{
  "message": "Descriptive error message",
  "errors": {
    "field": "Specific validation error"
  }
}
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **MongoDB** running locally or a MongoDB Atlas connection string

### Installation

```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>

# 1. Install backend dependencies & configure env
cd server
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
# Update .env if your MongoDB URI differs

# 2. Install frontend dependencies
cd ../client
npm install
```

### Running Locally

Start both servers in separate terminals:

```bash
# Terminal 1 — API server (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — React client (http://localhost:5173)
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The Vite dev server automatically proxies `/api` requests to the backend.

---

## Testing

```bash
cd server
npm test
```

The test suite runs **18 API tests** covering validation, filtering, summary aggregation, updates, deletes, `404` handling, malformed JSON, and database failures. Because the Mongoose model is mocked, these tests run without requiring a live MongoDB instance (see _Known Limitations_).

---

## Screenshots

## Screenshots

![SpendWise Home](docs/home.jpeg)

![Edit Expense](docs/edit.png)

---

## AI Development Experience (Code0)

I used the **Code0 VS Code extension** throughout development for _(e.g., understanding the codebase, scaffolding components, debugging, refactoring, and drafting tests)_.

### Activity 1: Expense CRUD API and MongoDB aggregation

- **Prompt / task:** Ask Code0 to design/implement `expenseRoutes.js`, `expenseController.js`, and the `/api/expenses/summary` aggregation pipeline (with `category`, `search`, `from`, and `to` filters).
- **How it helped:** [e.g., Drafted the controller handlers, filter query builder, and `$facet`/`$group` aggregation structure.]
- **What I verified myself:** [e.g., Tested `POST`, `GET`, `PUT`, and `DELETE` with sample ₹ entries and confirmed totals in MongoDB.]
- **Outcome:** [e.g., Kept the controller logic and verified the response shape matches `api.js`.]

### Activity 2: Request validation and centralized error handling

- **Prompt / task:** Ask Code0 how to return consistent `{ message, errors }` responses for bad inputs, 404s, and malformed JSON.
- **How it helped:** [e.g., Suggested field-level checks in `validate.js` and status-code mapping in `errorHandler.js`.]
- **What I verified myself:** [e.g., Sent invalid amounts, bad IDs, and broken JSON to confirm 400/404/500 responses.]
- **Outcome:** [e.g., Wired `validate.js` and `errorHandler.js` into `app.js` and mirrored key checks in `ExpenseForm.jsx`.]

### Activity 3: React UI state, filtering, and unreachable-API handling

- **Prompt / task:** Ask Code0 to build/refine `App.jsx`, `Filters.jsx`, `ExpenseList.jsx`, and `Summary.jsx` with empty, loading, and error states.
- **How it helped:** [e.g., Generated the fetch wrapper in `api.js` and component props for live summary updates.]
- **What I verified myself:** [e.g., Stopped the backend to verify the unreachable-API message, then tested search/date filters in Vite.]
- **Outcome:** [e.g., Shipped the client components with INR formatting and clear fallback states.]

### Activity 4: Mocked API test suite (`expense.test.js`)

- **Prompt / task:** Ask Code0 to write Jest + Supertest cases covering validation, filters, summary, 404s, and DB errors with a mocked model.
- **How it helped:** [e.g., Created the test scaffolding and mock setup so `npm test` runs without MongoDB.]
- **What I verified myself:** [e.g., Ran `npm test` and confirmed all 18 tests pass, plus adjusted assertions where needed.]
- **Outcome:** [e.g., Committed `server/tests/expense.test.js` and documented the mock limitation.]

## Known Limitations

- **No authentication:** All expenses are stored in a single shared collection.
- **Mocked API tests:** Automated tests mock the Mongoose model; real database behavior (indexes and aggregation pipelines) was verified manually.
- **No pagination:** All matching expenses are loaded at once.
- **Fixed currency:** Amounts are formatted exclusively in INR (`₹`).
- **No frontend tests:** Automated test coverage is currently backend-only.

---

## Roadmap / Next Steps

- User authentication and per-user data isolation
- Pagination for large expense lists
- Monthly budgets and spending alerts
- CSV export
- Integration tests using `mongodb-memory-server`
