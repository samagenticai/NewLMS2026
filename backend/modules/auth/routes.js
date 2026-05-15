const express = require("express");
const router = express.Router();
const { register, login, logout, me, checkEmail } = require("./controller");
const { auth } = require("../../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", auth, me);
router.post("/check-email", checkEmail);

module.exports = router;