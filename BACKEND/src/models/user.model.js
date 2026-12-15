const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    unique: [true, "username already taken"],
    require: true,
  },
  email: {
    type: String,
    unique: [true, "Account Already exists with this email address "],
    require: true,
  },
  password: {
    type: String,
    require: true,
  },
  resetPasswordToken: {
    type: String,
    select: false,
  },
  resetPasswordExpires: {
    type: Date,
    select: false,
  },
});

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
