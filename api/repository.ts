import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { AppData, QueueItem } from "./types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = process.env.DATA_PATH || path.join(__dirname, "..", "data", "data.json");

function readData(): AppData {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as AppData;
}

function writeData(data: AppData): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export function getStations(): AppData {
  return readData();
}

export function reserve(
  stationId: "A" | "B",
  nickname: string,
  description: string
): { queueNumber: number } {
  const data = readData();
  const station = data.stations[stationId];
  const queueNumber = data.nextQueueNumber;
  data.nextQueueNumber += 1;

  const item = { queueNumber, nickname, description };

  if (!station.current) {
    station.current = item;
  } else {
    station.queue.push(item);
  }

  writeData(data);
  return { queueNumber };
}

export function complete(stationId: "A" | "B"): {
  success: boolean;
  nextInLine: QueueItem | null;
} {
  const data = readData();
  const station = data.stations[stationId];

  if (!station.current) {
    return { success: false, nextInLine: null };
  }

  station.completedToday += 1;

  let nextInLine: QueueItem | null = null;
  if (station.queue.length > 0) {
    station.current = station.queue.shift()!;
    nextInLine = station.current;
  } else {
    station.current = null;
  }

  writeData(data);
  return { success: true, nextInLine };
}

export function reset(): { success: boolean } {
  const data: AppData = {
    stations: {
      A: { current: null, queue: [], completedToday: 0 },
      B: { current: null, queue: [], completedToday: 0 },
    },
    nextQueueNumber: 1,
  };
  writeData(data);
  return { success: true };
}
