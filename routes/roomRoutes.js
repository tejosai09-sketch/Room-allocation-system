const express = require("express");
const router = express.Router();

const {
    createRoom,
    getRooms
} = require("../controllers/roomController");

const { protect, wardenOnly } = require("../middleware/authMiddleware");

// Anyone logged in can view rooms
router.get("/", protect, getRooms);

// Only wardens can create rooms
router.post("/", protect, wardenOnly, createRoom);

module.exports = router;