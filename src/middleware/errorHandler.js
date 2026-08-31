class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

function errorHandler(err, req, res, next) {
  // Operational AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // JSON syntax error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON payload in request body',
    });
  }

  // Prisma Error: Unique constraint failed
  if (err.code === 'P2002') {
    const targets = err.meta && err.meta.target ? err.meta.target.join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `Unique constraint violation on ${targets}`,
    });
  }

  // Prisma Error: Record not found
  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: err.meta && err.meta.cause ? err.meta.cause : 'Record not found',
    });
  }

  // Prisma Error: Foreign key constraint failed
  if (err.code === 'P2003') {
    return res.status(400).json({
      success: false,
      message: `Foreign key constraint violation on ${err.meta?.field_name || 'relation'}`,
    });
  }

  // Generic fallback error (production-safe, no stack trace leaked)
  console.error('Unhandled Error:', err);
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
}

module.exports = {
  AppError,
  errorHandler,
};
