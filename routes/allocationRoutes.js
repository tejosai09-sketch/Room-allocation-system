const express = require("express");
const router = express.Router();

const {
    allocateStudent,
    releaseStudent
} = require("../controllers/allocationController");

const {
    protect,
    wardenOnly
} = require("../middleware/authMiddleware");

// Only authenticated wardens can allocate students
router.post("/", protect, wardenOnly, allocateStudent);

// Only authenticated wardens can release students
router.delete("/:allocationId", protect, wardenOnly, releaseStudent);

module.exports = router;