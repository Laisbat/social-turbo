import { Router } from "express";
import * as ctl from "./routes";
const r = Router();
r.post("/signup", ctl.signup);
r.post("/login", ctl.login);
r.post("/refresh", ctl.refresh);
r.post("/logout", ctl.logout);
export default r;
