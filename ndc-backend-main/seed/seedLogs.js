const mongoose = require("mongoose");

async function seedLogs() {
  const AuditLog = mongoose.model("AuditLog");
  
  // Clear existing logs to ensure a clean slate with user data
  await AuditLog.deleteMany({});

  const dummyLogs = [
    { user: "admin@ndc.edu", action: "POST", resource: "/api/departments-page" },
    { user: "editor@example.com", action: "PUT", resource: "/api/blogs" },
    { user: "admin@ndc.edu", action: "POST", resource: "/api/gallery" },
    { user: "editor@example.com", action: "PUT", resource: "/api/home" },
    { user: "admin@ndc.edu", action: "GET", resource: "/api/apply-now-forms/1234/read" },
  ];

  await AuditLog.insertMany(dummyLogs);
  console.log(`Seeded ${dummyLogs.length} dummy audit logs.`);
}

module.exports = { seedLogs };
