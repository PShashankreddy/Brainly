import { Router } from 'express';
import type { Request, Response } from 'express';
import { ShareLink } from '../models/ShareLink.js';
import { Content } from '../models/Content.js';
import { User } from '../models/User.js';
import { shareBrainSchema } from '../utils/validators.js';
import { authMiddleware } from '../middleware/auth.js';
import { randomBytes } from 'crypto';

const router = Router();

// POST /api/v1/brain/share - Create or toggle share link
router.post('/brain/share', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { share } = shareBrainSchema.parse(req.body);

    if (share) {
      let shareLink = await ShareLink.findOne({ userId });

      if (!shareLink) {
        const hash = randomBytes(10).toString('hex');
        shareLink = await ShareLink.create({ hash, userId });
      }

      res.status(200).json({ link: `/api/v1/brain/${shareLink.hash}` });
    } else {
      await ShareLink.findOneAndDelete({ userId });
      res.status(200).json({ message: 'Brain sharing disabled' });
    }
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(411).json({ message: 'Error in inputs', errors: error.errors });
      return;
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/v1/brain/:shareLink - Get shared brain content
router.get('/brain/:shareLink', async (req: Request, res: Response) => {
  try {
    const shareLink = req.params.shareLink;

    if (!shareLink || Array.isArray(shareLink)) {
      res.status(400).json({ message: 'Invalid share link' });
      return;
    }

    const link = await ShareLink.findOne({ hash: shareLink });

    if (!link) {
      res.status(404).json({ message: 'Share link not found or sharing is disabled' });
      return;
    }

    const user = await User.findById(link.userId).select('username');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const contents = await Content.find({ userId: link.userId }).populate('tags', 'title').sort({ createdAt: -1 });

    const formattedContent = contents.map((content: any) => ({
      id: content._id,
      type: content.type,
      link: content.link,
      title: content.title,
      tags: content.tags.map((tag: any) => tag.title),
    }));

    res.status(200).json({ username: user.username, content: formattedContent });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;