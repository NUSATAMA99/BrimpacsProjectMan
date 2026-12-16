/**
 * Standardized API response helpers matching docs/03-ENGINEERING/API-Contract.md.
 * Never exposes raw internal stack traces to callers.
 */
const ResponseUtil = {
  success(data, message, requestId) {
    return ResponseUtil._json({
      success: true,
      data: data !== undefined ? data : null,
      message: message || 'Operation completed',
      requestId: requestId || Utilities.getUuid(),
    });
  },

  error(message, errorCode, requestId) {
    return ResponseUtil._json({
      success: false,
      data: null,
      message: message || 'Request failed',
      errorCode: errorCode || 'INTERNAL_ERROR',
      requestId: requestId || Utilities.getUuid(),
    });
  },

  _json(payload) {
    return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
      ContentService.MimeType.JSON
    );
  },
};
