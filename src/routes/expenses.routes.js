
const express = require('express');
const controller = require('../controllers/expenses.controller');
const paymentsController = require('../controllers/payments.controller');
const conversionController = require('../controllers/conversion.controller');
const validate = require('../middleware/validate');
const validatePayment = require('../middleware/validatePayment');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/')
  .get(controller.getAll)
  .post(validate(false), controller.create)
  .all(methodNotAllowed('GET, HEAD, POST'));

router.route('/:id/payments')
  .get(paymentsController.getAll)
  .post(validatePayment, paymentsController.create)
  .all(methodNotAllowed('GET, HEAD, POST'));

router.route('/:id/payments/:paymentId')
  .delete(paymentsController.remove)
  .all(methodNotAllowed('DELETE'));

router.route('/:id/convert')
  .get(conversionController.convert)
  .all(methodNotAllowed('GET, HEAD'));

router.route('/:id')
  .get(controller.getOne)
  .put(validate(false), controller.replace)
  .patch(validate(true), controller.patch)
  .delete(controller.remove)
  .all(methodNotAllowed('GET, HEAD, PUT, PATCH, DELETE'));

module.exports = router;
