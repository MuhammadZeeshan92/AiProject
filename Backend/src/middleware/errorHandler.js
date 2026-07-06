export function errorHandler(error, _request, response, _next) {
  const statusCode = error.statusCode || 500
  const message = error.message || 'Internal Server Error'
  const errors = Array.isArray(error.errors) ? error.errors : []

  response.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}
