/**
 * User, Role, and Permission management service.
 * Enforces email uniqueness and SUPER_ADMIN protection.
 */
const UserService = {
  getUsers() {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.USERS);
    return rows.map((r) => {
      const copy = Object.assign({}, r);
      delete copy._rowNumber;
      return copy;
    });
  },

  getRoles() {
    const rolesTable = SheetRepo.readTable(CONFIG.SHEETS.ROLES);
    const permTable = SheetRepo.readTable(CONFIG.SHEETS.PERMISSIONS);
    return rolesTable.rows.map((r) => {
      const role = Object.assign({}, r);
      delete role._rowNumber;
      role.permissions = permTable.rows
        .filter((p) => String(p.ROLE_KEY) === String(r.ROLE_KEY))
        .map((p) => {
          const perm = Object.assign({}, p);
          delete perm._rowNumber;
          return perm;
        });
      return role;
    });
  },

  createUser(payload, actorUserId, requestId) {
    const email = String(payload.email || '').trim().toLowerCase();
    const fullName = String(payload.fullName || '').trim();
    const roleKey = String(payload.roleKey || '').trim().toUpperCase();
    const departmentId = String(payload.departmentId || '').trim();
    const status = String(payload.status || 'ACTIVE').trim().toUpperCase();
    const phone = String(payload.phone || '').trim();

    if (!email || !email.includes('@') || !fullName || !roleKey) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Email, full name, and role are required' };
    }

    return SheetRepo.withScriptLock(() => {
      const { headers, rows } = SheetRepo.readTable(CONFIG.SHEETS.USERS);
      const actor = rows.find((u) => String(u.USER_ID) === String(actorUserId));
      if (!actor || (actor.ROLE_KEY !== 'SUPER_ADMIN' && actor.ROLE_KEY !== 'ADMIN')) {
        return { ok: false, errorCode: 'FORBIDDEN', message: 'Insufficient permissions to create user' };
      }
      if (roleKey === 'SUPER_ADMIN' && actor.ROLE_KEY !== 'SUPER_ADMIN') {
        return { ok: false, errorCode: 'FORBIDDEN', message: 'Only SUPER_ADMIN can assign SUPER_ADMIN role' };
      }

      const duplicate = rows.find((u) => String(u.EMAIL).trim().toLowerCase() === email);
      if (duplicate) {
        return { ok: false, errorCode: 'CONFLICT', message: 'A user with this email already exists' };
      }

      const roles = SheetRepo.readTable(CONFIG.SHEETS.ROLES).rows;
      const validRole = roles.find((r) => String(r.ROLE_KEY) === roleKey && String(r.IS_ACTIVE) === 'TRUE');
      if (!validRole) {
        return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid or inactive roleKey' };
      }

      const now = new Date().toISOString();
      const newUser = {
        USER_ID: SheetRepo.generateId('USR'),
        EMAIL: email,
        FULL_NAME: fullName,
        ROLE_KEY: roleKey,
        DEPARTMENT_ID: departmentId,
        STATUS: status,
        PHONE: phone,
        LAST_LOGIN_AT: '',
        CREATED_AT: now,
        UPDATED_AT: now,
      };

      SheetRepo.appendRecord(CONFIG.SHEETS.USERS, headers, newUser);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_USER',
        entityType: 'USER',
        ENTITY_ID: newUser.USER_ID,
        entityId: newUser.USER_ID,
        newValue: newUser,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: newUser };
    });
  },

  updateUser(payload, actorUserId, requestId) {
    const userId = String(payload.userId || '').trim();
    if (!userId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'userId is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const { headers, rows } = SheetRepo.readTable(CONFIG.SHEETS.USERS);
      const actor = rows.find((u) => String(u.USER_ID) === String(actorUserId));
      if (!actor || (actor.ROLE_KEY !== 'SUPER_ADMIN' && actor.ROLE_KEY !== 'ADMIN')) {
        return { ok: false, errorCode: 'FORBIDDEN', message: 'Insufficient permissions to update user' };
      }
      const existing = rows.find((u) => String(u.USER_ID) === userId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'User not found' };
      }
      const nextRole = payload.roleKey ? String(payload.roleKey).trim().toUpperCase() : existing.ROLE_KEY;
      if ((existing.ROLE_KEY === 'SUPER_ADMIN' || nextRole === 'SUPER_ADMIN') && actor.ROLE_KEY !== 'SUPER_ADMIN') {
        return { ok: false, errorCode: 'FORBIDDEN', message: 'Only SUPER_ADMIN can modify SUPER_ADMIN accounts' };
      }
      const nextStatus = payload.status ? String(payload.status).trim().toUpperCase() : existing.STATUS;

      // Protect last active SUPER_ADMIN
      if (existing.ROLE_KEY === 'SUPER_ADMIN' && (nextRole !== 'SUPER_ADMIN' || nextStatus !== 'ACTIVE')) {
        const activeSuperAdmins = rows.filter(
          (u) => String(u.ROLE_KEY) === 'SUPER_ADMIN' && String(u.STATUS) === 'ACTIVE'
        );
        if (activeSuperAdmins.length <= 1) {
          return {
            ok: false,
            errorCode: 'CONFLICT',
            message: 'Cannot deactivate or downgrade the last active SUPER_ADMIN',
          };
        }
      }

      const updated = Object.assign({}, existing, {
        FULL_NAME: payload.fullName !== undefined ? String(payload.fullName).trim() : existing.FULL_NAME,
        ROLE_KEY: nextRole,
        DEPARTMENT_ID:
          payload.departmentId !== undefined ? String(payload.departmentId).trim() : existing.DEPARTMENT_ID,
        STATUS: nextStatus,
        PHONE: payload.phone !== undefined ? String(payload.phone).trim() : existing.PHONE,
        UPDATED_AT: new Date().toISOString(),
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(CONFIG.SHEETS.USERS, headers, existing._rowNumber, updated);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'UPDATE_USER',
        entityType: 'USER',
        entityId: userId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: updated };
    });
  },
};
