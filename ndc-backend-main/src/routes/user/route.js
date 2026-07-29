const express = require("express");
const controller = require("../../controllers/user/controller");
const { authenticate, requireAdmin } = require("../../middleware/auth");

const router = express.Router();

router.get("/", authenticate, requireAdmin, controller.getUsers);
router.get("/:id", authenticate, requireAdmin, controller.getUserById);
router.post("/", authenticate, requireAdmin, controller.createUser);
router.put("/:id", authenticate, requireAdmin, controller.updateUser);
router.delete("/:id", authenticate, requireAdmin, controller.deleteUser);

module.exports = router;
