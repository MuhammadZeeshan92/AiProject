export function asyncHandler(handler) {
  return function asyncWrapper(request, response, next) {
    Promise.resolve(handler(request, response, next)).catch(next)
  }
}
