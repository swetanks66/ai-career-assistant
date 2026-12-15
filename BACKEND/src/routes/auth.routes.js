const express = require("express");
const authcontroller = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const authRouter = express.Router();

/**
 *@route POST /api/auth/register 
 *@description Register a new user
   @access Public
 */

authRouter.post("/register", authcontroller.registerUserController);

/**
 *@route POST /api/auth/login 
 *@description login user with email and password
   @access Public
 */

authRouter.post("/login", authcontroller.loginUserController);

authRouter.post("/forgot-password", authcontroller.forgotPasswordController);

authRouter.post(
  "/reset-password/:token",
  authcontroller.resetPasswordController,
);

/**
 *@route GET /api/auth/logout
 *@description clear token from user cookie and add the token in blacklist
   @access Public
 */

authRouter.get("/logout", authcontroller.logoutUserController);

/**
 *@route GET /api/auth/get-me
 *@description Get the current logged in user details
   @access Private
 */

authRouter.get(
  "/get-me",
  authMiddleware.authuser,
  authcontroller.getMeController,
);

module.exports = authRouter;
