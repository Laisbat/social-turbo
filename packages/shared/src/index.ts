import { z } from "zod";

export const PostCreateSchema = z.object({
  content: z.string().min(1).max(1000),
});

export const SignUpSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(6),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type PostCreateInput = z.infer<typeof PostCreateSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
