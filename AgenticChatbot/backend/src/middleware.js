/**
 * Middleware Functions
 * Request validation and error handling
 */

/**
 * Validate chat request
 */
function validateRequest(req, res, next) {
  const { message, sessionId } = req.body;

  // Validate message
  if (!message || typeof message !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Message is required and must be a string',
    });
  }

  if (message.trim().length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Message cannot be empty',
    });
  }

  if (message.length > 1000) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Message is too long (max 1000 characters)',
    });
  }

  // Validate region if provided
  const { region } = req.body;
  if (region) {
    const validRegions = ['US', 'UK', 'DE', 'FR', 'JP', 'CA', 'AU'];
    if (!validRegions.includes(region.toUpperCase())) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Invalid region. Supported regions: ${validRegions.join(', ')}`,
      });
    }
  }

  // Validate sessionId if provided
  if (sessionId && typeof sessionId !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'SessionId must be a string',
    });
  }

  next();
}

/**
 * Handle errors
 */
function handleError(error, req, res) {
  console.error('Error:', error);

  // Determine status code based on error type
  let statusCode = 500;
  let message = 'An unexpected error occurred';

  if (error.message.includes('timeout')) {
    statusCode = 504;
    message = 'Request timeout - please try again';
  } else if (error.message.includes('not found')) {
    statusCode = 404;
    message = error.message;
  } else if (error.message.includes('validation')) {
    statusCode = 400;
    message = error.message;
  } else if (process.env.NODE_ENV === 'development') {
    message = error.message;
  }

  res.status(statusCode).json({
    error: getErrorName(statusCode),
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
}

/**
 * Get error name from status code
 */
function getErrorName(statusCode) {
  const errorNames = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
  };

  return errorNames[statusCode] || 'Error';
}

/**
 * Logging middleware
 */
function requestLogger(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });

  next();
}

module.exports = {
  validateRequest,
  handleError,
  requestLogger,
};
