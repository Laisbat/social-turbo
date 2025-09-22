import { LoginSchema, SignUpSchema } from "@shared/dto";
import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { prisma } from "../../prisma";
import {
  issueRefresh,
  refreshCookieOptions,
  rotateRefresh,
  signAccess,
} from "../../tokens";

export async function signup(req: Request, res: Response) {
  const parsed = SignUpSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.flatten() });

  const { email, name, password } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email already in use" });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, name, password: hash },
  });
  return res.status(201).json({ id: user.id, email, name, bio: user.bio });
}

export async function login(req: Request, res: Response) {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: "Invalid credentials" });

  const access = signAccess(user.id);
  const refresh = await issueRefresh(user.id);
  res.cookie("rt", refresh, refreshCookieOptions());
  return res.json({
    accessToken: access,
    user: { id: user.id, email, name: user.name, bio: user.bio },
  });
}

export async function refresh(req: Request, res: Response) {
  const rt = req.cookies?.rt as string | undefined;
  if (!rt) return res.status(401).json({ error: "Missing refresh token" });

  const rotated = await rotateRefresh(rt);
  if (!rotated) return res.status(401).json({ error: "Invalid refresh token" });

  const access = signAccess(rotated.userId);
  res.cookie("rt", rotated.newToken, refreshCookieOptions());
  return res.json({ accessToken: access });
}

export async function logout(req: Request, res: Response) {
  res.clearCookie("rt", { path: "/auth/refresh" });
  return res.status(204).end();
}
