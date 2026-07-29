const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getConnections,
  disconnectProvider,
  redirectToOAuth,
  oauthCallback,
} = require('../controllers/connectionController');

const router = express.Router();

// Public callback endpoint hit by third-party redirect responses
router.get('/oauth/:provider/callback', oauthCallback);

// Public redirect endpoint triggered to start authorization redirects
router.get('/oauth/:provider', redirectToOAuth);

// Authorized operations
router.use(protect);
router.get('/', getConnections);
router.post('/disconnect/:provider', disconnectProvider);

module.exports = router;
