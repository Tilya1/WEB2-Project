export function validateExpense(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return 'Request body must be a JSON object';
  }

  if (typeof data.title !== 'string' || data.title.trim() === '') {
    return 'Field "title" is required and must be a non-empty string';
  }

  if (typeof data.title !== 'string' || data.title.length > 100) {
    return 'Title should be shorter than 100';
  }

  if (typeof data.amount !== 'number' || Number.isNaN(data.amount)) {
    return 'Field "amount" is required and must be a number';
  }
  if (data.amount <= 0) {
    return 'Field "amount" must be greater than 0';
  }

  if (typeof data.category !== 'string' || data.category.trim() === '') {
    return 'Field "category" is required and must be a non-empty string';
  }

  if (typeof data.date !== 'string') {
    return 'Field "date" is required and must be a string like "2026-12-11"';
  }
  if (Number.isNaN(new Date(data.date).getTime())) {
    return 'Field "date" must be a valid date, for example "2026-12-11"';
  }

  if (data.note !== undefined && typeof data.note !== 'string') {
    return 'Field "note" must be a string';
  }

  if (data.isRecurring !== undefined && typeof data.isRecurring !== 'boolean') {
    return 'Field "isRecurring" must be true or false';
  }

  return null;
}
