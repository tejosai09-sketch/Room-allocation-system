const Room = require("../models/Room");

// CREATE ROOM
const createRoom = async (req, res) => {
    try {
        const { roomNumber, block, capacity } = req.body;

        if (!roomNumber || !block || !capacity) {
            return res.status(400).json({
                success: false,
                message: "Room number, block and capacity are required"
            });
        }

        if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
            return res.status(400).json({
                success: false,
                message: "Capacity must be a positive integer"
            });
        }

        const room = await Room.create({
            roomNumber,
            block,
            capacity
        });

        res.status(201).json({
            success: true,
            message: "Room created successfully",
            room
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "Room number already exists"
                : "Failed to create room"
        });
    }
};

// GET ALL ROOMS
const getRooms = async (req, res) => {
    try {
        const rooms = await Room.find().sort({ roomNumber: 1 });

        res.status(200).json({
            success: true,
            count: rooms.length,
            rooms
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve rooms"
        });
    }
};

module.exports = { createRoom, getRooms };