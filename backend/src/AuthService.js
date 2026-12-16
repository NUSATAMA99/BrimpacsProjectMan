/**
 * Gmail OTP Authentication Service.
 * Sends 6-digit OTPs ONLY to registered & ACTIVE emails in USERS sheet.
 * Stores SHA-256 hashes (never plaintext OTPs) in OTP_TOKENS.
 */
const AuthService = {
  _hashOtp(email, code) {
    const raw = String(email).trim().toLowerCase() + ':' + String(code).trim();
    const digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      raw,
      Utilities.Charset.UTF_8
    );
    return digest
      .map((byte) => {
        const v = byte < 0 ? byte + 256 : byte;
        return ('0' + v.toString(16)).slice(-2);
      })
      .join('');
  },

  _generateNumericOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  },

  requestOtp(payload, requestId) {
    const email = String(payload.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Valid email is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const usersTable = SheetRepo.readTable(CONFIG.SHEETS.USERS);
      const user = usersTable.rows.find(
        (u) => String(u.EMAIL).trim().toLowerCase() === email
      );

      if (!user) {
        return {
          ok: false,
          errorCode: 'NOT_FOUND',
          message: 'Email is not registered in BRIMPACS',
        };
      }
      if (String(user.STATUS).toUpperCase() !== 'ACTIVE') {
        return {
          ok: false,
          errorCode: 'FORBIDDEN',
          message: 'User account is not active',
        };
      }

      const otpTable = SheetRepo.readTable(CONFIG.SHEETS.OTP_TOKENS);
      const nowMs = Date.now();
      const recentOtp = otpTable.rows
        .filter((t) => String(t.EMAIL).trim().toLowerCase() === email && String(t.USED) !== 'TRUE')
        .sort((a, b) => new Date(b.CREATED_AT).getTime() - new Date(a.CREATED_AT).getTime())[0];

      if (recentOtp) {
        const elapsedSec = (nowMs - new Date(recentOtp.CREATED_AT).getTime()) / 1000;
        if (elapsedSec < CONFIG.OTP_COOLDOWN_SECONDS) {
          const waitSec = Math.ceil(CONFIG.OTP_COOLDOWN_SECONDS - elapsedSec);
          return {
            ok: false,
            errorCode: 'CONFLICT',
            message: 'Please wait ' + waitSec + ' seconds before requesting a new OTP',
          };
        }
      }

      const code = AuthService._generateNumericOtp();
      const otpHash = AuthService._hashOtp(email, code);
      const nowIso = new Date(nowMs).toISOString();
      const expiresIso = new Date(nowMs + CONFIG.OTP_TTL_MINUTES * 60 * 1000).toISOString();

      SheetRepo.appendRecord(CONFIG.SHEETS.OTP_TOKENS, otpTable.headers, {
        OTP_ID: SheetRepo.generateId('OTP'),
        EMAIL: email,
        OTP_HASH: otpHash,
        EXPIRES_AT: expiresIso,
        ATTEMPTS: 0,
        USED: 'FALSE',
        CREATED_AT: nowIso,
      });

      MailApp.sendEmail({
        to: email,
        subject: 'BRIMPACS Login Verification Code: ' + code,
        htmlBody:
          '<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">' +
          '<h2 style="color:#5b21b6;margin:0 0 12px;">BRIMPACS Verification Code</h2>' +
          '<p style="color:#334155;font-size:14px;">Use the following 6-digit code to sign in to BRIMPACS Project Manager &amp; Budget Tracker:</p>' +
          '<div style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#0f172a;background:#ede9fe;padding:16px;text-align:center;border-radius:8px;margin:16px 0;">' +
          code +
          '</div>' +
          '<p style="color:#64748b;font-size:12px;">This code expires in ' +
          CONFIG.OTP_TTL_MINUTES +
          ' minutes. If you did not request this login, please ignore this email.</p>' +
          '</div>',
      });

      AuditService.recordAuditEvent({
        userId: user.USER_ID,
        action: 'REQUEST_OTP',
        entityType: 'AUTH',
        entityId: user.USER_ID,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return {
        ok: true,
        data: {
          email: email,
          expiresInMinutes: CONFIG.OTP_TTL_MINUTES,
        },
      };
    });
  },

  verifyOtp(payload, requestId) {
    const email = String(payload.email || '').trim().toLowerCase();
    const code = String(payload.code || '').trim();

    if (!email || !/^\d{6}$/.test(code)) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Valid email and 6-digit OTP code are required',
      };
    }

    return SheetRepo.withScriptLock(() => {
      const otpTable = SheetRepo.readTable(CONFIG.SHEETS.OTP_TOKENS);
      const latest = otpTable.rows
        .filter((t) => String(t.EMAIL).trim().toLowerCase() === email && String(t.USED) !== 'TRUE')
        .sort((a, b) => new Date(b.CREATED_AT).getTime() - new Date(a.CREATED_AT).getTime())[0];

      if (!latest) {
        return {
          ok: false,
          errorCode: 'UNAUTHORIZED',
          message: 'No active OTP found. Please request a new code.',
        };
      }

      if (Date.now() > new Date(latest.EXPIRES_AT).getTime()) {
        return {
          ok: false,
          errorCode: 'UNAUTHORIZED',
          message: 'OTP has expired. Please request a new code.',
        };
      }

      const attempts = Number(latest.ATTEMPTS || 0);
      if (attempts >= CONFIG.OTP_MAX_ATTEMPTS) {
        return {
          ok: false,
          errorCode: 'FORBIDDEN',
          message: 'Maximum OTP attempts exceeded. Please request a new code.',
        };
      }

      const expectedHash = AuthService._hashOtp(email, code);
      const cleanLatest = Object.assign({}, latest);
      delete cleanLatest._rowNumber;

      if (expectedHash !== String(latest.OTP_HASH)) {
        cleanLatest.ATTEMPTS = attempts + 1;
        SheetRepo.updateRecordByRow(
          CONFIG.SHEETS.OTP_TOKENS,
          otpTable.headers,
          latest._rowNumber,
          cleanLatest
        );
        return {
          ok: false,
          errorCode: 'UNAUTHORIZED',
          message: 'Invalid OTP code',
        };
      }

      cleanLatest.USED = 'TRUE';
      SheetRepo.updateRecordByRow(
        CONFIG.SHEETS.OTP_TOKENS,
        otpTable.headers,
        latest._rowNumber,
        cleanLatest
      );

      const usersTable = SheetRepo.readTable(CONFIG.SHEETS.USERS);
      const user = usersTable.rows.find(
        (u) => String(u.EMAIL).trim().toLowerCase() === email
      );
      if (!user || String(user.STATUS).toUpperCase() !== 'ACTIVE') {
        return {
          ok: false,
          errorCode: 'FORBIDDEN',
          message: 'User account is not active',
        };
      }

      const nowIso = new Date().toISOString();
      const updatedUser = Object.assign({}, user, {
        LAST_LOGIN_AT: nowIso,
        UPDATED_AT: nowIso,
      });
      delete updatedUser._rowNumber;
      SheetRepo.updateRecordByRow(
        CONFIG.SHEETS.USERS,
        usersTable.headers,
        user._rowNumber,
        updatedUser
      );

      AuditService.recordAuditEvent({
        userId: user.USER_ID,
        action: 'LOGIN_OTP',
        entityType: 'AUTH',
        entityId: user.USER_ID,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return {
        ok: true,
        data: {
          USER_ID: updatedUser.USER_ID,
          EMAIL: updatedUser.EMAIL,
          FULL_NAME: updatedUser.FULL_NAME,
          ROLE_KEY: updatedUser.ROLE_KEY,
          DEPARTMENT_ID: updatedUser.DEPARTMENT_ID,
          STATUS: updatedUser.STATUS,
        },
      };
    });
  },

  getCurrentUser(userId) {
    if (!userId) {
      return { ok: false, errorCode: 'UNAUTHORIZED', message: 'Missing userId' };
    }
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.USERS);
    const user = rows.find((u) => String(u.USER_ID) === String(userId));
    if (!user || String(user.STATUS).toUpperCase() !== 'ACTIVE') {
      return { ok: false, errorCode: 'UNAUTHORIZED', message: 'User not found or inactive' };
    }
    const clean = Object.assign({}, user);
    delete clean._rowNumber;
    return { ok: true, data: clean };
  },
};
