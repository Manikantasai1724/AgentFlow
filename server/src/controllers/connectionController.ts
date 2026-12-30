import type { AuthenticatedHandler } from '../types';
import Connection from '../models/Connection';
// @desc    Get connected integrations status
// @route   GET /api/connections
// @access  Private
export const getConnections: AuthenticatedHandler = async (req, res, next) => {
  try {
    const connections = await Connection.find({ user: res.locals.user._id });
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
export const disconnectProvider: AuthenticatedHandler = async (req, res, next) => {
  try {
    const { provider } = req.params;
    await Connection.findOneAndDelete({ user: res.locals.user._id, provider });

    return res.status(200).json({
      success: true,
      message: `Successfully disconnected ${provider} integration.`,
    });
  } catch (err) {
    next(err);
  }
};

// Preserve the existing simulated integration flow without passing a JWT in URLs.
export const oauthCallback: AuthenticatedHandler = async (req, res, next) => {
  try {
    const { provider } = req.params;
    if (!['gmail', 'sheets', 'slack', 'discord'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Unsupported provider' });
    }
    const user = res.locals.user;

    const accessToken = 'mock_access_token_value_xyz';
    const refreshToken = 'mock_refresh_token_value_abc';
    let metadata: { email?: string; username?: string } = {};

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
