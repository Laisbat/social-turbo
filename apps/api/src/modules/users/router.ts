import { Router } from "express";
import { z } from "zod";
import { AuthReq, requireAuth } from "../../middleware/auth";
import { prisma } from "../../prisma";

const r = Router();

r.get("/me", requireAuth, async (req: AuthReq, res) => {
  const me = await prisma.user.findUnique({ where: { id: req.userId } });
  return res.json({
    id: me?.id,
    email: me?.email,
    name: me?.name,
    bio: me?.bio,
  });
});

r.put("/me", requireAuth, async (req: AuthReq, res) => {
  const schema = z.object({
    name: z.string().min(1),
    bio: z.string().max(280),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.flatten() });
  const u = await prisma.user.update({
    where: { id: req.userId! },
    data: parsed.data,
    select: { id: true, email: true, name: true, bio: true },
  });
  return res.json(u);
});

export default r;
