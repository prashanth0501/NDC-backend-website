const express = require("express");
const controller = require("../../controllers/dashboard/controller");
const { authenticate } = require("../../middleware/auth");

const router = express.Router();

router.get("/stats", authenticate, controller.getStats);

module.exports = router;
