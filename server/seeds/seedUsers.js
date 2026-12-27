const path = require("path");
const dotenv = require("dotenv");

// Load environment variables from server/.env
dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const User = require("./models/User");

/**
 * Development / demo accounts for university viva.
 * Passwords are hashed by the User model pre-save hook (bcryptjs).
 * Users are created only if they do not already exist.
 */
const demoUsers = [
  {
    name: "Examify Admin",
    email: "admin@examify.com",
    password: "Password123",
    role: "admin",
    phone: "03000000001",
  },
  {
    name: "Examify Instructor",
    email: "instructor@examify.com",
    password: "Password123",
    role: "instructor",
    phone: "03000000002",
  },
  {
    name: "Examify Student",
    email: "student@examify.com",
    password: "Password123",
    role: "student",
    phone: "03000000003",
    batch: "Batch 2024",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const demoUser of demoUsers) {
      const existing = await User.findOne({ email: demoUser.email });

      if (existing) {
        if (demoUser.role === "student" && demoUser.batch && existing.batch !== demoUser.batch) {
          existing.batch = demoUser.batch;
          await existing.save();
          console.log(`Updated batch for: ${demoUser.email}`);
        } else {
          console.log(`Skipped (already exists): ${demoUser.email}`);
        }
        continue;
      }

      await User.create(demoUser);
      console.log(`Created: ${demoUser.email} (${demoUser.role})`);
    }

    console.log("Seed finished. These are DEMO accounts for development only.");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed.");
    console.error(error.message);
    process.exit(1);
  }
};

seedUsers();
