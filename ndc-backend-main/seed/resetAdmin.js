require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { loadAllModels } = require("./loadModels");

async function run() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  }

  await mongoose.connect(MONGO_URI);
  loadAllModels();
  const User = mongoose.model("User");

  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  
  // Upsert to guarantee the admin exists with the current password
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    { 
      name: "Admin", 
      email: ADMIN_EMAIL, 
      password: password, 
      role: "admin" 
    },
    { upsert: true, new: true }
  );
  
  console.log(`Successfully reset admin account: ${ADMIN_EMAIL} with password from .env`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
