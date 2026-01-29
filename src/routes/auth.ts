import { Router } from 'express';
import type { Request, Response } from 'express';
import { User } from '../models/User.js';
import { authSchema } from '../utils/validators.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

const router = Router();

// POST /api/v1/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { username, password } = authSchema.parse(req.body);

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      res.status(403).json({ message: 'User already exists with this username' });
      return;
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({ username, password: hashedPassword });

    res.status(200).json({ message: 'Signed up successfully', userId: user._id });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(411).json({ message: 'Error in inputs', errors: error.errors });
      return;
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/v1/signin
router.post('/signin', async (req: Request, res: Response) => {
  try {
    const { username, password } = authSchema.parse(req.body);

    const user = await User.findOne({ username });
    if (!user) {
      res.status(403).json({ message: 'Wrong username or password' });
      return;
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      res.status(403).json({ message: 'Wrong username or password' });
      return;
    }

    const token = signToken(user._id.toString());
    res.status(200).json({ token });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(411).json({ message: 'Error in inputs', errors: error.errors });
      return;
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;