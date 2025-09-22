import crypto from "crypto";
import * as jwt from "jsonwebtoken";
import { ENV, IS_PROD } from "./env";
import { prisma } from "./prisma";

export function signAccess(userId: string): string {
  return jwt.sign({ sub: userId }, ENV.JWT_SECRET, {
    expiresIn: ENV.ACCESS_TTL as any,
  });
}

function sha256(s: string) {
  return crypto.createHash("sha256").update(s).digest("hex");
}
function randomToken() {
  return crypto.randomBytes(64).toString("hex");
}

export async function issueRefresh(userId: string) {
  const token = randomToken();
  const tokenHash = sha256(token);
  const expiresAt = new Date(
    Date.now() + ENV.REFRESH_DAYS * 24 * 60 * 60 * 1000
  );
  await prisma.refreshToken.create({ data: { userId, tokenHash, expiresAt } });
  return token;
}

export function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax" as const,
    path: "/auth/refresh",
    maxAge: ENV.REFRESH_DAYS * 24 * 60 * 60,
  };
}

export async function rotateRefresh(oldToken: string) {
  const hash = sha256(oldToken);
  const existing = await prisma.refreshToken.findFirst({
    where: { tokenHash: hash, revoked: false },
  });
  if (!existing || existing.expiresAt < new Date()) return null;

  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revoked: true },
  });
  const newToken = await issueRefresh(existing.userId);
  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { replacedByToken: newToken },
  });
  return { userId: existing.userId, newToken };
}
