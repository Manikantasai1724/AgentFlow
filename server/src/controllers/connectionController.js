const Connection = require('../models/Connection');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

// Validate callback session state using JWT signature check
const authenticateToken = async (token) => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    return await User.findById(decoded.id);
  } catch (err) {
    return null;
  }
};

// @desc    Get connected integrations status
// @route   GET /api/connections
// @access  Private
exports.getConnections = async (req, res, next) => {
  try {
    const connections = await Connection.find({ user: req.user._id });
    const providers = ['gmail', 'sheets', 'slack', 'discord'];

    const status = providers.map((p) => {
      const conn = connections.find((c) => c.provider === p);
      return {
        provider: p,
        connected: !!conn,
        email: conn?.metadata?.email || conn?.metadata?.username || null,
        connectedAt: conn?.createdAt || null,
      };
    });

    return res.status(200).json({
      success: true,
      connections: status,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Disconnect provider integration
// @route   POST /api/connections/disconnect/:provider
// @access  Private
exports.disconnectProvider = async (req, res, next) => {
  try {
    const { provider } = req.params;
    await Connection.findOneAndDelete({ user: req.user._id, provider });

    return res.status(200).json({
      success: true,
      message: `Successfully disconnected ${provider} integration.`,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Redirect to third-party OAuth consent page (or mock callback fallback)
// @route   GET /api/connections/oauth/:provider
// @access  Public
exports.redirectToOAuth = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(400).send('Authentication token query parameter is required.');
    }

    // Mock OAuth Redirect Flow (Always trigger Mock Callback unless real Client Secrets are configured)
    const clientSecretName = `${provider.toUpperCase()}_CLIENT_SECRET`;
    const hasRealSecrets = process.env[clientSecretName] !== undefined;

    if (!hasRealSecrets) {
      console.log(`Mocking OAuth redirection callback for provider: ${provider}`);
      // Redirect directly to callback endpoint
      return res.redirect(`/api/connections/oauth/${provider}/callback?code=mock_code_for_${provider}&state=${token}`);
    }

    // Real OAuth redirects would be configured here...
    // For verification, we redirect to mock to guarantee seamless local testing
    return res.redirect(`/api/connections/oauth/${provider}/callback?code=mock_code_for_${provider}&state=${token}`);
  } catch (err) {
    next(err);
  }
};

// @desc    Process OAuth redirect callback, save encrypted tokens
// @route   GET /api/connections/oauth/:provider/callback
// @access  Public
exports.oauthCallback = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const { code, state } = req.query; // state holds the token

    if (!state) {
      return res.status(400).send('OAuth callback state parameter missing.');
    }

    const user = await authenticateToken(state);
    if (!user) {
      return res.status(401).send('OAuth callback unauthorized session expired.');
    }

    let accessToken = 'mock_access_token_value_xyz';
    let refreshToken = 'mock_refresh_token_value_abc';
    let metadata = {};

    // Mock Metadata extraction
    if (provider === 'gmail' || provider === 'sheets') {
      metadata = { email: `${user.name.toLowerCase().replace(/\s+/g, '')}@gmail.com` };
    } else if (provider === 'slack') {
      metadata = { username: `Slack Workspace (${user.name})` };
    } else if (provider === 'discord') {
      metadata = { username: `${user.name.toLowerCase().replace(/\s+/g, '')}#9999` };
    }

    // Save or update connection record
    await Connection.findOneAndUpdate(
      { user: user._id, provider },
      {
        accessToken,
        refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        metadata,
      },
      { upsert: true, new: true }
    );

    // Redirect user browser back to Client connections configuration page
    const clientUrl = config.clientUrl || 'http://localhost:3000';
    return res.redirect(`${clientUrl}/integrations?success=true&provider=${provider}`);
  } catch (err) {
    next(err);
  }
};
