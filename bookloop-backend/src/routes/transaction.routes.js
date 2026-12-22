const express = require('express');
const controller = require('../controllers/transaction.controller');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  createTransactionSchema,
  updateFulfillmentSchema,
  transactionIdSchema,
  createReviewSchema,
} = require('../validators/transaction.validator');

const router = express.Router();
router.use(authenticate);

router.get('/', controller.getMyTransactions);
router.post('/', validate(createTransactionSchema), controller.requestTransaction);
router.patch('/:id/accept', validate(transactionIdSchema), controller.acceptTransaction);
router.patch('/:id/fulfillment', validate(updateFulfillmentSchema), controller.updateFulfillment);
router.patch('/:id/complete', validate(transactionIdSchema), controller.confirmCompletion);
router.post('/:id/reviews', validate(createReviewSchema), controller.createReview);

module.exports = router;
