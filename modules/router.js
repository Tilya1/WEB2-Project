import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getAll, getById, getByCategory, getTotal, create } from './storage.js';
import { validateExpense } from './validator.js';

const PUBLIC_DIR = path.join(import.meta.dirname, '..', 'public');

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function sendFile(res, fileName, contentType) {
  const filePath = path.join(PUBLIC_DIR, fileName);
  const content = await readFile(filePath);

  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}

function sendNotFoundPage(res, pathname) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"><title>404 Not Found</title></head>
  <body>
    <h1>404 — Page Not Found</h1>
    <p>Page ${pathname} does not exist.</p>
    <a href="/">Go to the main page</a>
  </body>
</html>`);
}

function sendMethodNotAllowed(res, method, pathname, allowed) {
  res.writeHead(405, {
    'Content-Type': 'application/json; charset=utf-8',
    'Allow': allowed
  });
  res.end(JSON.stringify({ error: `Method ${method} is not allowed for ${pathname}. Allowed: ${allowed}` }));
}

async function readBody(req) {
  let body = '';

  for await (const chunk of req) {
    body += chunk;
  }

  return body;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/') {
    await sendFile(res, 'index.html', 'text/html; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && pathname === '/style.css') {
    await sendFile(res, 'style.css', 'text/css; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && pathname === '/app.js') {
    await sendFile(res, 'app.js', 'text/javascript; charset=utf-8');
    return;
  }

  if (req.method === 'POST' && pathname === '/api/expenses') {
    const body = await readBody(req);

    let data;
    try {
      data = JSON.parse(body);
    } catch (error) {
      sendJson(res, 400, { error: 'Request body must be valid JSON' });
      return;
    }

    const errorMessage = validateExpense(data);
    if (errorMessage !== null) {
      sendJson(res, 400, { error: errorMessage });
      return;
    }

    const newExpense = await create({
      title: data.title.trim(),
      amount: data.amount,
      category: data.category.trim().toLowerCase(),
      date: data.date,
      note: data.note || '',
      isRecurring: data.isRecurring === true
    });

    sendJson(res, 201, newExpense);
    return;
  }

  if (req.method === 'GET' && pathname === '/api/expenses') {
    const category = url.searchParams.get('category');

    let expenses;
    if (category) {
      expenses = await getByCategory(category);
    } else {
      expenses = await getAll();
    }

    sendJson(res, 200, expenses);
    return;
  }

  if (req.method === 'GET' && pathname === '/api/total') {
    const total = await getTotal();

    sendJson(res, 200, {total: total});
    return;
  }

  if (req.method === 'GET' && pathname.startsWith('/api/expenses/')) {
    const parts = pathname.split('/');
    const id = parts[3];

    const expense = await getById(id);

    if (expense === null) {
      sendJson(res, 404, { error: `Expense with id ${id} not found` });
      return;
    }

    sendJson(res, 200, expense);
    return;
  }

  if (pathname === '/api/expenses') {
    sendMethodNotAllowed(res, req.method, pathname, 'GET, POST');
    return;
  }

  if (pathname === '/api/total') {
    sendMethodNotAllowed(res, req.method, pathname, 'GET');
    return;
  }

  if (pathname.startsWith('/api/expenses/')) {
    sendMethodNotAllowed(res, req.method, pathname, 'GET');
    return;
  }

  if (pathname.startsWith('/api')) {
    sendJson(res, 404, { error: `Path ${pathname} not found` });
    return;
  }

  sendNotFoundPage(res, pathname);
}
