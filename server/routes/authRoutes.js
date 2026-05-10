import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";

const router = Router();

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
  };
}

router.get("/session", async (req, res) => {
  if (!req.session.userId) {
    res.json({ user: null });
    return;
  }

  const user = await User.findById(req.session.userId);
  res.json({ user: user ? sanitizeUser(user) : null });
});

router.post("/register", async (req, res) => {
  const { fullName, email, password } = req.body ?? {};

  if (!fullName || !email || !password) {
    res.status(400).json({ error: "Full name, email, and password are required." });
    return;
  }

  if (String(password).length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters long." });
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409).json({ error: "An account with this email already exists." });
    return;
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  await User.create({
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    passwordHash,
  });

  res.status(201).json({ message: "Registration successful. Please log in." });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const isMatch = await bcrypt.compare(String(password), user.passwordHash);

  if (!isMatch) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  req.session.userId = user._id.toString();
  res.json({ user: sanitizeUser(user) });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("cropguard.sid");
    res.json({ ok: true });
  });
});

export default router;
