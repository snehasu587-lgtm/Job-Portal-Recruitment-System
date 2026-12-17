require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "abc.technologies.test@gmail.com";
    const newPassword = "JobConnect@2026";

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const user = await User.findOneAndUpdate(
      { email },
      { password: hashedPassword },
      { new: true }
    );

    if (!user) {
      console.log("Company account not found.");
    } else {
      console.log("Password reset successfully!");
      console.log("Email:", email);
      console.log("New password:", newPassword);
    }

    await mongoose.disconnect();
  } catch (error) {
    console.log("Error:", error.message);
  }
}

resetPassword();