const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blacklist.model");
const crypto = require("crypto");
const { sendPasswordResetEmail } = require("../services/email.service");
/**
 *
 * @name resgisterUserController
 * @param   register a new user , expects username , email and password in the request body
 * @access public
 */
async function registerUserController(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Please provide username, email and password",
    });
  }
  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });
  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "Account Already Exists with this email address and username ",
    });
  }
  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hash,
  });
  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );
  res.cookie("token", token);

  res.status(201).json({
    message: "User registed Successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}
/**
 *
 * @name loginUserController
 * @param   login a user , expects email and password in the request body
 * @access public
 */
async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: " Invalid Email or password",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: " Invalid password entered ",
    });
  }

  const token = jwt.sign(
    {
      id: user._id,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token);

  res.status(200).json({
    messgage: "user loggined in succesfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}
/**
 *
 * @name logoutUserController
 * @param    clearn token from user cookie and add the token in the blacklist
 * @access public
 */
async function logoutUserController(req, res) {
  const token = req.cookies.token;

  if (token) {
    await tokenBlackListModel.create({ token });
  }
  res.clearCookie("token");
  res.status(200).json({
    message: "user Logged out successfully",
  });
}
/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */

async function getMeController(req, res) {
  const user = await userModel.findById(req.user.id);

  console.log("req.user:", req.user);
  console.log("cookies:", req.cookies);
  console.log("auth header:", req.headers.authorization);

  res.status(200).json({
    message: "user details fetched successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

async function forgotPasswordController(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const genericResponse = {
    message: "If an account exists for that email, a password reset link has been sent.",
  };

  if (!email) {
    return res.status(400).json({ message: "Email is required." });
  }

  const user = await userModel.findOne({ email });
  if (!user) {
    return res.status(200).json(genericResponse);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  try {
    await sendPasswordResetEmail({
      email: user.email,
      username: user.username,
      token: resetToken,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    throw error;
  }

  return res.status(200).json(genericResponse);
}

async function resetPasswordController(req, res) {
  const { token } = req.params;
  const password = req.body.password;

  if (!password || password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long.",
    });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await userModel
    .findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    })
    .select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    return res.status(400).json({ message: "Reset link is invalid or expired." });
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return res.status(200).json({ message: "Password reset successfully." });
}

module.exports = {
  registerUserController,
  loginUserController,
  logoutUserController,
  getMeController,
  forgotPasswordController,
  resetPasswordController,
};
