import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import stationRoutes from "./routes/stations.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: express.Application = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api/stations", stationRoutes);

app.use(
  "/api/health",
  (_req: Request, res: Response): void => {
    res.status(200).json({ success: true, message: "ok" });
  }
);

if (process.env.NODE_ENV === "production") {
  const staticPath = path.join(__dirname, "..", "dist");
  app.use(express.static(staticPath));
  app.get("*", (_req: Request, res: Response) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });
}

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "接口未找到" });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ success: false, error: "服务器内部错误" });
});

export default app;
