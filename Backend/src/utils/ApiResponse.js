/**
 * Standard success envelope so the frontend always receives a predictable shape:
 * { success: true, message, data }
 */
export function sendResponse(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export default sendResponse;
