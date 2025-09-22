import { PostCreateSchema } from "@shared/dto";
import { Router } from "express";
import { AuthReq, requireAuth } from "../../middleware/auth";
import { prisma } from "../../prisma";

const r = Router();

r.get("/", async (_req, res) => {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, name: true } } },
  });
  res.json(
    posts.map((p) => ({
      id: p.id,
      content: p.content,
      createdAt: p.createdAt,
      author: { id: p.author.id, name: p.author.name },
    }))
  );
});

r.post("/", requireAuth, async (req: AuthReq, res) => {
  const parsed = PostCreateSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.flatten() });
  const post = await prisma.post.create({
    data: { authorId: req.userId!, content: parsed.data.content },
    include: { author: { select: { id: true, name: true } } },
  });
  res.status(201).json({
    id: post.id,
    content: post.content,
    createdAt: post.createdAt,
    author: { id: post.author.id, name: post.author.name },
  });
});

export default r;
