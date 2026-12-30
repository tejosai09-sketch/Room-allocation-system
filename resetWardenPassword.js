const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

dotenv.config();

async function resetPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const plainPassword = "NewPassword123";

        const hashedPassword = await bcrypt.hash(
            plainPassword,
            12
        );

        await User.updateOne(
            { email: "warden123@gmail.com" },
            { $set: { password: hashedPassword } }
        );

        console.log("Warden password updated successfully!");

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
}

resetPassword();