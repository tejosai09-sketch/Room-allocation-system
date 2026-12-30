const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    try {
        // Get authorization header
        const authHeader = req.headers.authorization;

        // Check token availability
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach user information
        req.user = decoded;

        // Allow request to continue
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Warden-only access
const wardenOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "warden") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Only wardens can perform this action."
        });
    }

    next();
};

module.exports = { protect, wardenOnly };