const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * User schema for Examify (Requirement 1 only).
 * role is locked to admin | instructor | student via enum.
 * password is hashed before save and never returned in JSON.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false, // do not include password unless we ask for it
    },
    role: {
      type: String,
      enum: ["admin", "instructor", "student"],
      required: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    // Students belong to a batch/class so they only see assigned exams
    batch: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true, // createdAt and updatedAt
  }
);

// Hash the password whenever it is new or changed
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare a plain-text password with the stored hash (used at login)
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Never include the password when converting a user document to JSON
userSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
