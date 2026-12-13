import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', 'expenses.json');

async function readData() {
  let text;

  try {
    text = await readFile(DATA_FILE, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeFile(DATA_FILE, '[]');
      return [];
    }
    throw error;
  }

  return JSON.parse(text);
}

async function saveData(list) {
  await writeFile(DATA_FILE, JSON.stringify(list, null, 2));
}

export async function getAll() {
  const list = await readData();
  return list;
}

export async function getById(id) {
  const list = await readData();

  for (const expense of list) {
    if (expense.id === id) {
      return expense;
    }
  }

  return null;
}

export async function create(data) {
  const list = await readData();

  const newExpense = {
    id: crypto.randomUUID(),
    title: data.title,
    amount: data.amount,
    category: data.category,
    date: data.date,
    note: data.note,
    isRecurring: data.isRecurring
  };

  list.push(newExpense);
  await saveData(list);

  return newExpense;
}

export async function getByCategory(category) {
  const list = await readData();
  const result = [];

  for (const expense of list) {
      if (expense.category === category){
        result.push(expense)
      }
  }
  return result;
}

export async function getTotal() {
  const list = await readData();
  let total = 0;

  for (const expense of list) {
    total += expense.amount
  }
  return total;
}