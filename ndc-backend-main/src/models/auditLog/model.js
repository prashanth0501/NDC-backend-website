const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    action: { type: String, required: true },
    resource: { type: String, required: true },
  },
  { timestamps: true }
);
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ resource: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
