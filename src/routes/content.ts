import { Router } from 'express';
import type { Request, Response } from 'express';
import { Content } from '../models/Content.js';
import { Tag } from '../models/Tag.js';
import { contentSchema, deleteContentSchema } from '../utils/validators.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// POST /api/v1/content - Add new content
router.post('/content', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, link, title, tags } = contentSchema.parse(req.body);

    const tagIds = [];
    for (const tagTitle of tags) {
      let tag = await Tag.findOne({ title: tagTitle.toLowerCase() });
      if (!tag) {
        tag = await Tag.create({ title: tagTitle.toLowerCase() });
      }
      tagIds.push(tag._id);
    }

    const content = await Content.create({ type, link, title, tags: tagIds, userId });

    res.status(200).json({
      message: 'Content added successfully',
      content: { id: content._id, type, link, title, tags },
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(411).json({ message: 'Error in inputs', errors: error.errors });
      return;
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/v1/content - Get all user's content
router.get('/content', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const contents = await Content.find({ userId }).populate('tags', 'title').sort({ createdAt: -1 });

    const formattedContent = contents.map((content: any) => ({
      id: content._id,
      type: content.type,
      link: content.link,
      title: content.title,
      tags: content.tags.map((tag: any) => tag.title),
    }));

    res.status(200).json({ content: formattedContent });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/v1/content - Delete content
router.delete('/content', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { contentId } = deleteContentSchema.parse(req.body);

    const content = await Content.findById(contentId);

    if (!content) {
      res.status(404).json({ message: 'Content not found' });
      return;
    }

    if (content.userId.toString() !== userId) {
      res.status(403).json({ message: 'You do not have permission to delete this content' });
      return;
    }

    await Content.findByIdAndDelete(contentId);
    res.status(200).json({ message: 'Content deleted successfully' });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(411).json({ message: 'Error in inputs', errors: error.errors });
      return;
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;