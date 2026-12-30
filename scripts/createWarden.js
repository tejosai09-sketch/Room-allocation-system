require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const createWarden = async () => {
    try {
        const { WARDEN_NAME, WARDEN_EMAIL, WARDEN_PASSWORD } = process.env;

        if (!WARDEN_NAME || !WARDEN_EMAIL || !WARDEN_PASSWORD) {
            throw new Error("Warden environment variables are missing");
        }

        if (WARDEN_PASSWORD.length < 12) {
            throw new Error("Warden password must be at least 12 characters");
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: WARDEN_EMAIL.toLowerCase()
        });

        if (existingUser) {
            console.log("An account with this email already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(WARDEN_PASSWORD, 12);

        const warden = await User.create({
            name: WARDEN_NAME,
            email: WARDEN_EMAIL,
            password: hashedPassword,
            role: "warden"
        });

        console.log("Warden account created successfully!");
        console.log("Warden ID:", warden._id);
        console.log("Warden email:", warden.email);
        console.log("Role:", warden.role);

    } catch (error) {
        console.error("Warden setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createWarden();