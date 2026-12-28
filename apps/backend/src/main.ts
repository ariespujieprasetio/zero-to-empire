import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.js";
const app = await NestFactory.create(AppModule, { bodyParser: false });
app.enableCors({
  origin: process.env.FRONTEND_ORIGIN ?? "http://127.0.0.1:5173",
  methods: ["GET"],
  credentials: false,
});
app.enableShutdownHooks();
const port = Number(process.env.PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Invalid PORT");
await app.listen(port, process.env.HOST ?? "127.0.0.1");
