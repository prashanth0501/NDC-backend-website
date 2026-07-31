const AuditLog = require("../models/auditLog/model");

const auditMiddleware = async (req, res, next) => {
  res.on("finish", async () => {
    // Only log write methods that were successful or created
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && res.statusCode >= 200 && res.statusCode < 300) {
      try {
        const user = req.user ? req.user.email || req.user.id : "admin@ndc.edu";
        const action = req.method;
        const resource = req.originalUrl.split("?")[0]; // ignore query params for resource path
        
        await AuditLog.create({
          user,
          action,
          resource,
        });
      } catch (err) {
        console.error("Audit log error:", err);
      }
    }
  });
  next();
};

module.exports = auditMiddleware;
