
const errorMiddleware = (err, req, res, next) => {
  console.error('Backend Error:', {
    message: err.message,
    method: req.method,
    url: req.originalUrl,
    timestamp: new Date().toISOString()
  });

  const statusCode = err.statusCode || 500;

  const message =
    process.env.NODE_ENV === 'production'
      ? (
          statusCode >= 500
            ? 'Internal server error. Please try again later.'
            : err.message
        )
      : err.message || 'Something went wrong';

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorMiddleware;
