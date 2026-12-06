import { Request, Response } from 'express';
import prisma from '../config/db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import nodemailer from 'nodemailer';

export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, state, language, username } = req.body;

    // required fields
    if (!email || !password || !state || !language) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // existing user check
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        state,
        language,
        username, // ✅ optional
      },
    });

    // hide password
    const { password: _, ...userData } = user;

    return res
      .status(201)
      .json({ message: "Signup successful", user: userData });
  } catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ message: "Signup failed", error });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // JWT payload: we can also include username if you want
    const token = jwt.sign(
      {
        id: user.id,
        state: user.state,
        language: user.language,
        username: user.username ?? undefined,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        state: user.state,
        language: user.language,
        username: user.username ?? null, // ✅ send to frontend
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Login failed", error });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { id } = (req as any).user; // from auth middleware
    const { state, language, username } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        ...(state && { state }),
        ...(language && { language }),
        ...(username && { username }),
      },
    });

    const { password: _, ...userData } = updatedUser;

    res.json({
      message: "Profile updated successfully",
      user: userData,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ message: "Failed to update profile", error });
  }
};

// --- Password Reset Flow ---

function hashResetToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }
    const mailConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
    const localDevelopment = process.env.NODE_ENV === 'development' ||
      (process.env.NODE_ENV === undefined && process.env.npm_lifecycle_event === 'dev');
    if (!mailConfigured && !localDevelopment) {
      return res.status(503).json({ message: "Password reset email is temporarily unavailable" });
    }

    // 1. Check user (Always return success to prevent enumeration)
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Fake success
      return res.json({ message: "If the email is registered, an OTP has been sent." });
    }

    // 2. Generate OTP (6 digits)
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${user.id} FOR UPDATE`;
      await tx.passwordResetOTP.deleteMany({ where: { userId: user.id } });
      await tx.passwordResetOTP.create({
        data: { userId: user.id, otpHash, expiresAt: new Date(Date.now() + 180_000) },
      });
    });

    if (mailConfigured) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'LawGuide India - Password Reset OTP',
        text: `Your OTP for password reset is: ${otp}. It expires in 3 minutes.`,
      });
    } else {
      console.log(`[DEV MODE] OTP for ${email}: ${otp}`);
    }

    return res.json({ message: "If the email is registered, an OTP has been sent." });


  } catch (error) {
    console.error("Forgot Password Error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    if (typeof email !== 'string' || typeof otp !== 'string' || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Email and a 6-digit OTP are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ message: "Invalid Request" });

    const record = await prisma.passwordResetOTP.findFirst({
      where: { userId: user.id, verified: false },
      orderBy: { id: 'desc' },
    });

    if (!record) return res.status(400).json({ message: "Invalid OTP" });

    // 2. Check Expiry
    if (new Date() > record.expiresAt) {
        return res.status(400).json({ message: "OTP expired. Please resend." });
    }

    // 3. Check Attempts limit (Before verifying)
    if (record.attempts >= record.maxAttempts) {
        return res.status(400).json({ message: "Too many attempts. Please resend OTP." });
    }

    // 4. Verify Hash
    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      const update = await prisma.passwordResetOTP.updateMany({
        where: { id: record.id, verified: false, attempts: record.attempts },
        data: { attempts: { increment: 1 } },
      });
      if (!update.count) {
        return res.status(400).json({ message: "OTP changed. Please try again." });
      }
      const remaining = record.maxAttempts - record.attempts - 1;
      if (remaining === 0) {
        return res.status(400).json({ message: "Too many attempts. Please resend OTP." });
      }
      return res.status(400).json({ message: `Invalid OTP. Attempts remaining: ${remaining}` });
    }

    const resetToken = randomBytes(32).toString('hex');
    const claim = await prisma.passwordResetOTP.updateMany({
      where: {
        id: record.id,
        verified: false,
        attempts: { lt: record.maxAttempts },
        expiresAt: { gt: new Date() },
      },
      data: { verified: true, otpHash: hashResetToken(resetToken) },
    });
    if (!claim.count) {
      return res.status(400).json({ message: "OTP expired or already used. Please resend." });
    }

    return res.json({ message: "OTP verified successfully", resetToken });

  } catch (error) {
    console.error("Verify OTP Error:", error);
    return res.status(500).json({ message: "Verification failed" });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, newPassword, resetToken } = req.body;
    if (typeof email !== 'string' || typeof newPassword !== 'string' ||
        typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/.test(resetToken)) {
      return res.status(400).json({ message: "OTP verification required. Please start over." });
    }

    // Validate Password Strength (Basic)
    if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ message: "Invalid Request" });

    const tokenHash = hashResetToken(resetToken);
    const resetCredential = { userId: user.id, verified: true, otpHash: tokenHash };
    const record = await prisma.passwordResetOTP.findFirst({ where: resetCredential });
    if (!record || record.expiresAt <= new Date()) {
      return res.status(400).json({ message: "Reset request expired or already used. Please start over." });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const reset = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${user.id} FOR UPDATE`;
      const consumed = await tx.passwordResetOTP.deleteMany({
        where: { ...resetCredential, id: record.id, expiresAt: { gt: new Date() } },
      });
      if (!consumed.count) return false;
      await tx.user.update({ where: { id: user.id }, data: { password: hashedPassword } });
      return true;
    });
    if (!reset) {
      return res.status(400).json({ message: "Reset request expired or already used. Please start over." });
    }

    return res.json({ message: "Password reset successful. Please log in." });

  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({ message: "Reset failed" });
  }
};
