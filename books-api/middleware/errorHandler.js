const { constants } = require("../constants");

// Express knows this is an ERROR handler because it has 4 parameters.
// Any `throw new Error(...)` inside an asyncHandler ends up here.
const errorHandler = (err, req, res, next) => {
  // If the controller set a status (400, 404...) use it; otherwise it's our fault: 500
  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;

  let title;
  switch (statusCode) {
    case constants.VALIDATION_ERROR:
      title = "Validation Failed";
      break; // break = stop here, don't fall into the next case
    case constants.NOT_FOUND:
      title = "Not Found";
      break;
    case constants.UNAUTHORIZED:
      title = "Unauthorized";
      break;
    case constants.FORBIDDEN:
      title = "Forbidden";
      break;
    default:
      title = "Server Error";
  }

  // Send exactly ONE response
  res.status(statusCode).json({
    title,
    message: err.message,
    stackTrace: err.stack,
  });
};

module.exports = errorHandler;
