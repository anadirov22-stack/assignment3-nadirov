
const paymentModel = require('../models/payments.model');
const expenseModel = require('../models/expenses.model');

async function getAll(req, res) {
  const expense = await expenseModel.findById(req.params.id);

  if (!expense) {
    return res.status(404).json({
      error: { status: 404, message: 'Expense not found' }
    });
  }

  const payments = await paymentModel.findByExpenseId(req.params.id);

  res.json({
    count: payments.length,
    data: payments
  });
}

async function create(req, res) {
  const expense = await expenseModel.findById(req.params.id);

  if (!expense) {
    return res.status(404).json({
      error: { status: 404, message: 'Expense not found' }
    });
  }

  const payment = await paymentModel.create(req.params.id, req.body);

  res
    .location(`/api/expenses/${req.params.id}/payments/${payment.id}`)
    .status(201)
    .json({ data: payment });
}

async function remove(req, res) {
  const removed = await paymentModel.remove(
    req.params.id,
    req.params.paymentId
  );

  if (!removed) {
    return res.status(404).json({
      error: { status: 404, message: 'Payment not found' }
    });
  }

  res.status(204).end();
}

module.exports = {
  getAll,
  create,
  remove
};
