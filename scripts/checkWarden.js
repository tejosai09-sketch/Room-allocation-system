require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

async function checkWarden() {
    try {
        await connectDB();

        const email = "warden@example.com";
        const password = process.env.WARDEN_PASSWORD;

        const user = await User.findOne({ email });

        console.log("Warden exists:", !!user);

        if (!user) return;

        console.log("Role:", user.role);
        console.log("Password configured:", !!password);

        const matches = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password matches:", matches);

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkWarden();