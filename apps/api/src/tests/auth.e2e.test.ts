import request from "supertest";
import app from "../app";
import { prisma } from "../prisma";

beforeAll(async () => {
  await prisma.refreshToken.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

it("signup -> login -> refresh", async () => {
  await request(app)
    .post("/auth/signup")
    .send({ email: "a@a.com", name: "A", password: "secret12" })
    .expect(201);
  const login = await request(app)
    .post("/auth/login")
    .send({ email: "a@a.com", password: "secret12" })
    .expect(200);
  expect(login.body.accessToken).toBeDefined();
  const cookies = login.headers["set-cookie"];
  const refresh = await request(app)
    .post("/auth/refresh")
    .set("Cookie", cookies)
    .expect(200);
  expect(refresh.body.accessToken).toBeDefined();
});
