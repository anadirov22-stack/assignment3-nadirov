
const expenseModel = require('../models/expenses.model');
const exchangeRateService = require('../services/exchangeRate.service');

async function convert(req, res) {
  const currency = req.query.to;

  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Query parameter "to" must be a 3-letter uppercase currency code'
      }
    });
  }

  const expense = await expenseModel.findById(req.params.id);

  if (!expense) {
    return res.status(404).json({
      error: { status: 404, message: 'Expense not found' }
    });
  }

  try {
    const rate = await exchangeRateService.getExchangeRate(currency);
    const convertedAmount = Number((expense.amount * rate).toFixed(2));

    res.json({
      data: {
        expenseId: expense.id,
        amount: expense.amount,
        from: 'KZT',
        to: currency,
        rate,
        convertedAmount
      }
    });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(504).json({
        error: { status: 504, message: 'Exchange rate request timed out' }
      });
    }

    if (error.message === 'Exchange rate data is unavailable') {
      return res.status(404).json({
        error: { status: 404, message: 'Exchange rate data not found' }
      });
    }

    return res.status(502).json({
      error: { status: 502, message: 'Exchange rate API failure' }
    });
  }
}

module.exports = { convert };
