export function successResponse(response, message, data = {}, statusCode = 200) {
  return response.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

export function errorResponse(response, message, errors = [], statusCode = 400) {
  return response.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}
