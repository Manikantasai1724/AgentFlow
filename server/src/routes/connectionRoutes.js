const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getConnections,
  disconnectProvider,
  oauthCallback,
} = require('../controllers/connectionController');

const router = express.Router();

router.use(protect);
router.post('/oauth/:provider', oauthCallback);
router.get('/', getConnections);
router.post('/disconnect/:provider', disconnectProvider);

module.exports = router;
