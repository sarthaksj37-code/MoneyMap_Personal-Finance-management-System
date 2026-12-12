const express = require("express");
const { signup, login } = require("../controllers/authcontrollers");

const router = express.Router();

//for signup
router.post("/signup", signup);

//for login
router.post("/login", login);
module.exports = router;