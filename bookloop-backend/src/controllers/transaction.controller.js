const transactionService = require('../services/transaction.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const getMyTransactions = asyncHandler(async (req, res) => {
  const transactions = await transactionService.getMyTransactions(req.user.id);
  res.status(200).json(new ApiResponse(200, { transactions }, 'Transactions fetched'));
});

const requestTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.requestTransaction(
    req.user.id,
    req.body,
    req.app.get('io')
  );
  res.status(201).json(new ApiResponse(201, { transaction }, 'Request sent'));
});

const acceptTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.acceptTransaction(
    req.user.id,
    req.params.id,
    req.app.get('io')
  );
  res.status(200).json(new ApiResponse(200, { transaction }, 'Request accepted'));
});

const updateFulfillment = asyncHandler(async (req, res) => {
  const transaction = await transactionService.updateFulfillment(
    req.user.id,
    req.params.id,
    req.body,
    req.app.get('io')
  );
  res.status(200).json(new ApiResponse(200, { transaction }, 'Fulfillment details updated'));
});

const confirmCompletion = asyncHandler(async (req, res) => {
  const transaction = await transactionService.confirmCompletion(
    req.user.id,
    req.params.id,
    req.app.get('io')
  );
  res.status(200).json(new ApiResponse(200, { transaction }, 'Completion confirmed'));
});

const createReview = asyncHandler(async (req, res) => {
  const review = await transactionService.createReview(
    req.user.id,
    req.params.id,
    req.body,
    req.app.get('io')
  );
  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted'));
});

module.exports = {
  getMyTransactions,
  requestTransaction,
  acceptTransaction,
  updateFulfillment,
  confirmCompletion,
  createReview,
};
