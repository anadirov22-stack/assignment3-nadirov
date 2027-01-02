
const pool = require('../config/db');

function mapExpense(row) {
  if (!row) return null;

  return {
    id: row.id,
    description: row.description,
    amount: Number(row.amount),
    category: row.category,
    date: row.date.toISOString().slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function findAll(category) {
  let result;

  if (typeof category === 'string' && category.trim()) {
    result = await pool.query(
      `SELECT * FROM expenses
       WHERE LOWER(category) = LOWER($1)
       ORDER BY date DESC`,
      [category]
    );
  } else {
    result = await pool.query(
      'SELECT * FROM expenses ORDER BY date DESC'
    );
  }

  return result.rows.map(mapExpense);
}

async function findById(id) {
  let result;

  try {
    result = await pool.query(
      'SELECT * FROM expenses WHERE id = $1',
      [id]
    );
  } catch (error) {
    if (error.code === '22P02') return null;
    throw error;
  }

  if (result.rows.length === 0) return null;

  const expense = mapExpense(result.rows[0]);

  const paymentsResult = await pool.query(
    `SELECT id, expense_id, amount, paid_on, created_at
     FROM payments
     WHERE expense_id = $1
     ORDER BY paid_on`,
    [id]
  );

  expense.payments = paymentsResult.rows.map(row => ({
    id: row.id,
    expenseId: row.expense_id,
    amount: Number(row.amount),
    paidOn: row.paid_on.toISOString().slice(0, 10),
    createdAt: row.created_at
  }));

  return expense;
}

async function create(body) {
  const result = await pool.query(
    `INSERT INTO expenses (description, amount, category, date)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [body.description, body.amount, body.category, body.date]
  );

  return mapExpense(result.rows[0]);
}

async function update(id, body, partial = false) {
  const fields = ['description', 'amount', 'category', 'date'];

  const updates = fields.filter(field => body[field] !== undefined);

  if (updates.length === 0) return null;

  const values = updates.map(field => body[field]);

  const setClause = updates
    .map((field, index) => `${field} = $${index + 1}`)
    .join(', ');

  values.push(id);

  try {
    const result = await pool.query(
      `UPDATE expenses
       SET ${setClause}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    return mapExpense(result.rows[0]);
  } catch (error) {
    if (error.code === '22P02') return null;
    throw error;
  }
}

async function remove(id) {
  try {
    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1',
      [id]
    );

    return result.rowCount > 0;
  } catch (error) {
    if (error.code === '22P02') return false;
    throw error;
  }
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
