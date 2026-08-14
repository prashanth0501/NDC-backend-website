const express = require("express");
const controller = require("../../controllers/auth/controller");
const { authenticate } = require("../../middleware/auth");

const router = express.Router();

router.post("/login", controller.login);
router.post("/verify-login", controller.verifyLogin);
router.post("/request-otp", controller.requestOtp);
router.post("/verify-otp", controller.verifyOtp);
router.post("/reset-password", controller.resetPassword);
router.put("/update-password", controller.updatePassword);
router.get("/me", authenticate, controller.me);
router.put("/profile", authenticate, controller.updateProfile);

module.exports = router;
