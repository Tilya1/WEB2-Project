const list = document.getElementById('expense-list');
const filter = document.getElementById('filter');
const form = document.getElementById('expense-form');
const message = document.getElementById('message');

async function loadExpenses() {
  let url = '/api/expenses';

  if (filter.value !== '') {
    url = '/api/expenses?category=' + filter.value;
  }

  const response = await fetch(url);
  const expenses = await response.json();

  list.innerHTML = '';

  if (expenses.length === 0) {
    list.innerHTML = '<tr><td colspan="5">No expenses</td></tr>';
    return;
  }

  for (const expense of expenses) {
    list.innerHTML += `
      <tr>
        <td>${expense.title}</td>
        <td>${expense.amount} ₸</td>
        <td>${expense.category}</td>
        <td>${expense.date}</td>
        <td>${expense.note}</td>
      </tr>
    `;
  }
}

async function loadTotal() {
  const response = await fetch('/api/total');
  const data = await response.json();
  document.getElementById('total').textContent = data.total + ' ₸';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const newExpense = {
    title: document.getElementById('title').value,
    amount: Number(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    date: document.getElementById('date').value,
    note: document.getElementById('note').value,
    isRecurring: document.getElementById('isRecurring').checked
  };

  const response = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newExpense)
  });

  const result = await response.json();

  if (!response.ok) {
    message.textContent = result.error;
    message.className = 'error';
    return;
  }

  message.textContent = 'Added!';
  message.className = 'success';
  form.reset();

  loadExpenses();
  loadTotal();
});

filter.addEventListener('change', loadExpenses);

loadExpenses();
loadTotal();
