import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { ENV } from "./env";
import authRouter from "./modules/auth/router";
import postsRouter from "./modules/posts/router";
import usersRouter from "./modules/users/router";

const app = express();
app.use(helmet());
app.use(cors({ origin: ENV.FRONT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/posts", postsRouter);

export default app;
