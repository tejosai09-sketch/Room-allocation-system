const mongoose = require("mongoose");
const User = require("../models/User");
const Room = require("../models/Room");
const Allocation = require("../models/Allocation");

// ALLOCATE STUDENT TO ROOM
const allocateStudent = async (req, res) => {
    const { studentId, roomId } = req.body;

    if (!studentId || !roomId) {
        return res.status(400).json({
            success: false,
            message: "Student ID and Room ID are required"
        });
    }

    if (
        !mongoose.isValidObjectId(studentId) ||
        !mongoose.isValidObjectId(roomId)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID or room ID"
        });
    }

    const session = await mongoose.startSession();

    try {
        let newAllocation;

        await session.withTransaction(async () => {

            // Check whether the student exists
            const student = await User.findOne({
                _id: studentId,
                role: "student"
            }).session(session);

            if (!student) {
                throw new Error("STUDENT_NOT_FOUND");
            }

            // Check whether the room exists
            const room = await Room.findById(roomId).session(session);

            if (!room) {
                throw new Error("ROOM_NOT_FOUND");
            }

            // Check existing active allocation
            const existingAllocation = await Allocation.findOne({
                student: studentId,
                status: "active"
            }).session(session);

            if (existingAllocation) {
                throw new Error("STUDENT_ALREADY_ALLOCATED");
            }

            // Atomically reserve one available room space
            const updatedRoom = await Room.findOneAndUpdate(
                {
                    _id: roomId,
                    $expr: { $lt: ["$occupiedCount", "$capacity"] }
                },
                {
                    $inc: { occupiedCount: 1 }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedRoom) {
                throw new Error("ROOM_FULL");
            }

            // Update room status
            updatedRoom.status =
                updatedRoom.occupiedCount >= updatedRoom.capacity
                    ? "full"
                    : "available";

            await updatedRoom.save({ session });

            // Create allocation record
            const allocations = await Allocation.create(
                [{
                    student: studentId,
                    room: roomId,
                    allocatedBy: req.user.id,
                    status: "active"
                }],
                { session }
            );

            newAllocation = allocations[0];
        });

        return res.status(201).json({
            success: true,
            message: "Student allocated successfully",
            allocation: newAllocation
        });

    } catch (error) {

        const errors = {
            STUDENT_NOT_FOUND: [404, "Student not found"],
            ROOM_NOT_FOUND: [404, "Room not found"],
            STUDENT_ALREADY_ALLOCATED: [409, "Student already has an active room"],
            ROOM_FULL: [409, "Room is already full"]
        };

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Student already has an active allocation"
            });
        }

        console.error("Allocation error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to allocate student"
        });

    } finally {
        await session.endSession();
    }
};


// RELEASE STUDENT FROM ROOM
const releaseStudent = async (req, res) => {
    const { allocationId } = req.params;

    if (!mongoose.isValidObjectId(allocationId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid allocation ID"
        });
    }

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            // Find an active allocation
            const allocation = await Allocation.findOne({
                _id: allocationId,
                status: "active"
            }).session(session);

            if (!allocation) {
                throw new Error("ALLOCATION_NOT_FOUND");
            }

            // Release the allocation
            allocation.status = "released";
            allocation.releasedAt = new Date();

            await allocation.save({ session });

            // Decrease room occupancy
            const room = await Room.findOneAndUpdate(
                {
                    _id: allocation.room,
                    occupiedCount: { $gt: 0 }
                },
                {
                    $inc: { occupiedCount: -1 }
                },
                {
                    new: true,
                    session
                }
            );

            if (!room) {
                throw new Error("ROOM_UPDATE_FAILED");
            }

            room.status = "available";

            await room.save({ session });
        });

        return res.status(200).json({
            success: true,
            message: "Student successfully removed from room"
        });

    } catch (error) {

        if (error.message === "ALLOCATION_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Active allocation not found"
            });
        }

        console.error("Release error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to release student"
        });

    } finally {
        await session.endSession();
    }
};

module.exports = {
    allocateStudent,
    releaseStudent
};