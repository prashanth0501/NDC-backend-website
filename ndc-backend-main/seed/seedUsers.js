require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { loadAllModels } = require("./loadModels");

async function run() {
  const { MONGO_URI } = process.env;
  await mongoose.connect(MONGO_URI);
  loadAllModels();
  const User = mongoose.model("User");

  const roles = ["coo", "dean", "principal", "hod", "faculty"];
  const password = await bcrypt.hash("password123", 10);

  for (const role of roles) {
    const email = `${role}@example.com`;
    const existing = await User.findOne({ email });
    if (!existing) {
      const payload = {
        name: `Test ${role.toUpperCase()}`,
        email,
        password,
        role,
      };
      
      // Add department for scoped roles
      if (["hod", "faculty"].includes(role)) {
        payload.department = "computer-science";
      }

      await User.create(payload);
      console.log(`Created dummy user: ${email}`);
    } else {
      console.log(`Dummy user ${email} already exists.`);
    }
  }
  
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
