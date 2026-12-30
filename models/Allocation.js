const mongoose = require("mongoose");

const allocationSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        allocatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "released"],
            default: "active"
        },

        allocatedAt: {
            type: Date,
            default: Date.now
        },

        releasedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

// Prevent a student from having multiple active allocations.
allocationSchema.index(
    { student: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "active" }
    }
);

module.exports = mongoose.model("Allocation", allocationSchema);