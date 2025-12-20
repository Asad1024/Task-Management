import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { loginSchema, registerSchema } from '../lib/validations';
import { ZodError } from 'zod';
import { validateDatabaseUrl, getConnectionInfo, parseDatabaseUrl } from '../lib/db';
import type User from '../models/User';

const router = express.Router();

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    // Validate request body
    const validatedData = loginSchema.parse(req.body);

    // Ensure DB configured
    if (!validateDatabaseUrl()) {
      return res.status(500).json({
        error: "DATABASE_URL is not set or invalid. Please configure your database.",
        connectionInfo: getConnectionInfo(),
      });
    }

    // Import User model
    let UserModel: typeof User | null = null;
    try {
      const userModule = await import('../models/User');
      if (userModule && typeof userModule.ensureInitialized === 'function') {
        await userModule.ensureInitialized();
      }
      UserModel = userModule?.default ?? (userModule as { User?: typeof User })?.User ?? null;
    } catch (initErr) {
      const error = initErr as Error;
      console.warn('User model lazy init failed:', error.message || initErr);
    }

    if (UserModel && typeof UserModel.findOne === 'function') {
      try {
        const userRecord = await UserModel.findOne({ where: { email: validatedData.email } });

        if (!userRecord) {
          return res.status(401).json({ error: "Invalid email or password" });
        }

        const isValidPassword = await bcrypt.compare(validatedData.password, userRecord.password);

        if (!isValidPassword) {
          return res.status(401).json({ error: "Invalid email or password" });
        }

        // Generate JWT token
        const token = jwt.sign(
          { userId: userRecord.id, email: userRecord.email },
          process.env.JWT_SECRET || 'fallback-secret',
          { expiresIn: '24h' }
        );

        // Set HTTP-only cookie
        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60 * 1000, // 24 hours
        });

        return res.json({
          message: 'Login successful',
          user: {
            id: userRecord.id,
            email: userRecord.email,
            name: userRecord.name,
          },
        });

      } catch (ormError) {
        // console.error('ORM login failed:', ormError);
        return res.status(500).json({ error: 'Login failed' });
      }
    } else {
      return res.status(500).json({ error: 'User model not available' });
    }

  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }

    // console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    // Ensure database is configured
    if (!validateDatabaseUrl()) {
      return res.status(500).json({
        error: "DATABASE_URL is not set or invalid. Please configure your database.",
        connectionInfo: getConnectionInfo(),
      });
    }

    const validatedData = registerSchema.parse(req.body);

    // Import User model
    let UserModel: typeof User | null = null;
    try {
      const userModule = await import('../models/User');
      if (userModule && typeof userModule.ensureInitialized === 'function') {
        await userModule.ensureInitialized();
      }
      UserModel = userModule?.default ?? (userModule as { User?: typeof User })?.User ?? null;
    } catch (initErr) {
      const error = initErr as Error;
      console.warn('User model lazy init failed:', error.message || initErr);
    }

    if (UserModel && typeof UserModel.findOne === 'function') {
      try {
        // Check if user already exists
        const existing = await UserModel.findOne({ where: { email: validatedData.email } });
        if (existing) {
          return res.status(400).json({ error: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validatedData.password, 12);

        // Create user
        const created = await UserModel.create({
          email: validatedData.email,
          name: validatedData.name,
          password: hashedPassword,
        });

        if (!created || !created.id) {
          return res.status(500).json({ error: 'Failed to create user' });
        }

        // Generate JWT token
        const token = jwt.sign(
          { userId: created.id, email: created.email },
          process.env.JWT_SECRET || 'fallback-secret',
          { expiresIn: '24h' }
        );

        // Set HTTP-only cookie
        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60 * 1000, // 24 hours
        });

        return res.status(201).json({
          message: 'Registration successful',
          user: {
            id: created.id,
            email: created.email,
            name: created.name,
          },
        });

      } catch (ormError) {
        // console.error('ORM registration failed:', ormError);
        return res.status(500).json({ error: 'Registration failed' });
      }
    } else {
      return res.status(500).json({ error: 'User model not available' });
    }

  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }

    // console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

export default router;