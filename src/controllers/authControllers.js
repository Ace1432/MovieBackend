
import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body ?? {};

        // Validate input
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Name, email, and password are required",
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please provide a valid email address",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters",
            });
        }

        // Check if user already exists
        const userExists = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (userExists) {
            return res.status(409).json({
                message: "User already exists",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                name: normalizedName,
                email: normalizedEmail,
                password: hashedPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });

        // Send response
        return res.status(201).json({
            status: "success",
            data: { user },
        });

    } catch (error) {
        // Handle duplicate email race condition
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "User already exists",
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Something went wrong during registration",
        });
    }
};


const loginUser = async (req, res) => {
    const { email, password } = req.body ?? {};

    // Validate input
    const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
        return res.status(401).json({
            message: "Invalid email or password",
        });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(401).json({
            message: "Invalid email or password",
        });
    }

    // Send response
    return res.status(200).json({
        status: "success",
        data: { user },
    });
};

export { registerUser, loginUser };
