const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blacklist.model");

async function authuser(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "token not provided",
    });
  }
  const istokenBlackListed = await tokenBlackListModel.findOne({
    token,
  });
  if (istokenBlackListed) {
    return res.status(400).json({
      message: "token is invalid ",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "invalid token",
    });
  }
}

module.exports = { authuser };
