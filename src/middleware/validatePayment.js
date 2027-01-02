function validatePayment(req, res, next) {
  const { amount, paidOn } = req.body ?? {};
  const errors = [];

  if (!Number.isFinite(amount) || amount < 0.01 || amount > 9999999999.99) {
    errors.push('amount must be a number between 0.01 and 9999999999.99');
  }

  const validDate =
    typeof paidOn === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(paidOn) &&
    !Number.isNaN(Date.parse(paidOn)) &&
    new Date(paidOn).toISOString().slice(0, 10) === paidOn;

  if (!validDate) {
    errors.push('paidOn must be a valid date in YYYY-MM-DD format');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Validation failed',
        details: errors
      }
    });
  }

  next();
}

module.exports = validatePayment;