const config = require('../config/env');
const google = require('../services/googleAuthService');
const { createSession, options, cookieName } = require('../services/sessionService');

const flowCookie = cookieName + '-google';

function fail(res, page, error) {
  // Never forward provider text, codes, or token validation errors.
  const reason = error instanceof google.LoginError ? error.message : 'failed';
  return res.redirect(303, config.clientUrl + '/' + page + '?google=' + reason);
}

exports.start = async (req, res) => {
  const page = req.query.page === 'register' ? 'register' : 'login';
  try {
    const { url, binder } = await google.begin(page);
    res.cookie(flowCookie, binder, { ...options, maxAge: google.lifetime });
    return res.redirect(303, url);
  } catch (error) {
    return fail(res, page, error);
  }
};

exports.callback = async (req, res) => {
  let page = 'login';
  try {
    const login = await google.consume(req.query.state, req.cookies[flowCookie]);
    res.clearCookie(flowCookie, options);
    page = login.page;
    const user = await google.authenticate(req.query, login);
    createSession(res, user);
    return res.redirect(303, config.clientUrl + '/dashboard');
  } catch (error) {
    return fail(res, page, error);
  }
};
