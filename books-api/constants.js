// One place to keep the HTTP status codes we use, so we don't
// have "magic numbers" like 404 scattered across the code.
const constants = {
  VALIDATION_ERROR: 400, // the client sent bad / missing data
  UNAUTHORIZED: 401,     // not logged in
  FORBIDDEN: 403,        // logged in, but not allowed
  NOT_FOUND: 404,        // the thing asked for doesn't exist
  SERVER_ERROR: 500,     // something broke on our side
};

module.exports = { constants };
