const Connection = require('../models/Connection');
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

// Preserve the existing simulated integration flow without passing a JWT in URLs.
exports.oauthCallback = async (req, res, next) => {
  try {
    const { provider } = req.params;
    if (!['gmail', 'sheets', 'slack', 'discord'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Unsupported provider' });
    }
    const user = req.user;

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

    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
