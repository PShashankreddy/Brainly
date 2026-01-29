import { z } from 'zod';

// Signup/Signin validation
export const authSchema = z.object({
  username: z.string().min(3).max(10),
  password: z.string()
    .min(8)
    .max(20)
    .regex(/[A-Z]/, 'Must have uppercase')
    .regex(/[a-z]/, 'Must have lowercase')
    .regex(/[0-9]/, 'Must have number')
    .regex(/[^A-Za-z0-9]/, 'Must have special character'),
});

// Content validation
export const contentSchema = z.object({
  type: z.enum(['document', 'tweet', 'youtube', 'link']),
  link: z.string().url(),
  title: z.string().min(1).max(200),
  tags: z.array(z.string()).optional().default([]),
});

// Delete content validation
export const deleteContentSchema = z.object({
  contentId: z.string(),
});

// Share brain validation
export const shareBrainSchema = z.object({
  share: z.boolean(),
});