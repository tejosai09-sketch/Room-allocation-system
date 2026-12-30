require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const resetPassword = async () => {
    try {
        const email = "warden@example.com";
        const password = process.env.WARDEN_PASSWORD;

        if (!password || password.length < 12) {
            throw new Error("Set a password of at least 12 characters");
        }

        await connectDB();

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.findOneAndUpdate(
            { email, role: "warden" },
            { password: hashedPassword },
            { new: true }
        );

        if (!user) {
            throw new Error("Warden account not found");
        }

        console.log("Warden password updated successfully!");

    } catch (error) {
        console.error("Password reset failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();