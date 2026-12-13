# Personal Expense Tracker

WEB Technologies 2 (Back End) — Assignment 1
Aktilek Zhumagaliyev, IT-2503

A small web app for tracking my own monthly expenses. The server is written in plain Node.js (no Express) using only built-in modules: `node:http`, `node:fs/promises`, `node:path`, `node:crypto`, `node:url`.

## How to run

```bash
npm start
```

or, with auto-restart after every change:

```bash
npm run dev
```

Then open http://localhost:3000

No `npm install` is needed — the project has no dependencies.

## Project structure

```
Assignment1/
├── server.js            creates the server, try/catch → 500
├── modules/
│   ├── router.js        routing, readBody, 404 / 405
│   ├── storage.js       read/write data/expenses.json
│   ├── validator.js     checks POST data
│   └── logger.js        logs every request
├── public/              frontend (index.html, style.css, app.js)
├── data/expenses.json   the data
├── logs/requests.log    request log
├── report.pdf           report with screenshots
└── Screenshots/
```

## API

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/api/expenses` | all expenses | 200 |
| GET | `/api/expenses?category=food` | expenses of one category | 200 |
| GET | `/api/expenses/:id` | one expense | 200 / 404 |
| GET | `/api/total` | sum of all expenses | 200 |
| POST | `/api/expenses` | create an expense | 201 / 400 |

Other cases:
- known path with a wrong method → `405` with an `Allow` header
- unknown `/api/...` path → `404` JSON
- unknown page → `404` HTML page
- unexpected error → `500 {"error":"Internal Server Error"}`

### Expense fields

| Field | Type | Required |
|---|---|---|
| title | string, 1–100 characters | yes |
| amount | number > 0 | yes |
| category | string | yes |
| date | string, valid date (`2026-12-12`) | yes |
| note | string | no |
| isRecurring | boolean | no |

`id` is created by the server with `crypto.randomUUID()`.

Example:

```bash
curl -X POST localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"title":"Shawarma","amount":2200,"category":"food","date":"2026-12-12"}'
```
