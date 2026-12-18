import AuditLog from '../models/AuditLog.js';

export const logAudit = async ({ actor, action, module, targetId = null, details = {}, req = null }) => {
  try {
    if (!actor) return;
    await AuditLog.create({
      actor,
      action,
      module,
      targetId: targetId ? String(targetId) : null,
      details,
      ipAddress: req ? req.ip || req.headers['x-forwarded-for'] || '' : '',
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};
