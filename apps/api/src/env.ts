import "dotenv/config";

const req = (v: string | undefined, k: string): string => {
  if (!v) throw new Error(`Missing ${k}`);
  return v;
};

export const ENV = {
  PORT: Number(process.env.PORT ?? 4000),
  JWT_SECRET: req(process.env.JWT_SECRET, "JWT_SECRET"),
  DATABASE_URL: req(process.env.DATABASE_URL, "DATABASE_URL"),
  FRONT_ORIGIN: process.env.FRONT_ORIGIN ?? "http://localhost:3000",
  ACCESS_TTL: process.env.ACCESS_TOKEN_TTL ?? "15m",
  REFRESH_DAYS: Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 7),
  NODE_ENV: process.env.NODE_ENV ?? "development",
};

export const IS_PROD = ENV.NODE_ENV === "production";
