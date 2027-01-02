const pool = require('../config/db');

function mapPayment(row) {
  return {
    id: row.id,
    expenseId: row.expense_id,
    amount: Number(row.amount),
    paidOn: row.paid_on.toISOString().slice(0, 10),
    createdAt: row.created_at
  };
}

async function findByExpenseId(expenseId) {
  const result = await pool.query(
    `SELECT * FROM payments
     WHERE expense_id = $1
     ORDER BY paid_on`,
    [expenseId]
  );

  return result.rows.map(mapPayment);
}

async function create(expenseId, body) {
  const result = await pool.query(
    `INSERT INTO payments (expense_id, amount, paid_on)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [expenseId, body.amount, body.paidOn]
  );

  return mapPayment(result.rows[0]);
}

async function remove(expenseId, paymentId) {
  try {
    const result = await pool.query(
      `DELETE FROM payments
       WHERE expense_id = $1 AND id = $2`,
      [expenseId, paymentId]
    );

    return result.rowCount > 0;
  } catch (error) {
    if (error.code === '22P02') {
      return false;
    }

    throw error;
  }
}

module.exports = {
  findByExpenseId,
  create,
  remove
};
