const express = require('express');
const controller = require('../controllers/savedSearch.controller');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { createSavedSearchSchema } = require('../validators/savedSearch.validator');

const router = express.Router();
router.use(authenticate);

router.get('/', controller.listSavedSearches);
router.post('/', validate(createSavedSearchSchema), controller.createSavedSearch);
router.delete('/:id', controller.removeSavedSearch);

module.exports = router;
