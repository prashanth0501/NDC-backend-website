require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { loadAllModels } = require("./loadModels");

async function run() {
  const { MONGO_URI } = process.env;
  await mongoose.connect(MONGO_URI);
  loadAllModels();
  const User = mongoose.model("User");

  const existing = await User.findOne({ email: "editor@example.com" });
  if (!existing) {
    const password = await bcrypt.hash("password123", 10);
    await User.create({ name: "Dummy Editor", email: "editor@example.com", password, role: "editor" });
    console.log("Created dummy editor account: editor@example.com");
  } else {
    console.log("Dummy editor already exists.");
  }
  
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
