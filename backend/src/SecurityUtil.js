/**
 * Server-to-server request authentication for Apps Script Web App.
 * Next.js BFF must send matching GAS_API_SECRET stored in Script Properties.
 */
const SecurityUtil = {
  verifyRequestSecret(providedSecret) {
    const expected = PropertiesService.getScriptProperties().getProperty(
      CONFIG.PROP_KEYS.API_SECRET
    );
    if (!expected) {
      return { ok: false, errorCode: 'INTERNAL_ERROR', message: 'Backend secret is not configured' };
    }
    if (!providedSecret || providedSecret !== expected) {
      return { ok: false, errorCode: 'UNAUTHORIZED', message: 'Invalid server credentials' };
    }
    return { ok: true };
  },
};
