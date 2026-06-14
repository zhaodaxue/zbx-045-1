import { Router, type Request, type Response } from "express";
import * as repo from "../repository.js";
import type { StationResponse, ReserveRequest, CompleteRequest } from "../types.js";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const data = repo.getStations();
  const stations: StationResponse[] = ["A", "B"].map((id) => {
    const s = data.stations[id as "A" | "B"];
    return {
      id,
      current: s.current,
      waitCount: s.queue.length,
      estimatedMinutes: s.queue.length * 25,
      completedToday: s.completedToday,
      queue: s.queue,
    };
  });
  res.json({ stations });
});

router.post("/reserve", (req: Request, res: Response) => {
  const { stationId, nickname, description } = req.body as ReserveRequest;
  if (!stationId || !nickname || !description) {
    res.status(400).json({ error: "请填写完整信息" });
    return;
  }
  if (!nickname.trim() || !description.trim()) {
    res.status(400).json({ error: "昵称和故障描述不能为空" });
    return;
  }
  if (stationId !== "A" && stationId !== "B") {
    res.status(400).json({ error: "工位号无效" });
    return;
  }
  const result = repo.reserve(stationId, nickname.trim(), description.trim());
  res.json({
    queueNumber: result.queueNumber,
    stationId,
    message: `预约成功！您的排队序号为 ${result.queueNumber}（工位 ${stationId}）`,
  });
});

router.post("/complete", (req: Request, res: Response) => {
  const { stationId } = req.body as CompleteRequest;
  if (stationId !== "A" && stationId !== "B") {
    res.status(400).json({ error: "工位号无效" });
    return;
  }
  const result = repo.complete(stationId);
  if (!result.success) {
    res.status(400).json({ error: "当前工位空闲，无需完成" });
    return;
  }
  res.json(result);
});

router.post("/reset", (_req: Request, res: Response) => {
  const result = repo.reset();
  res.json(result);
});

export default router;
