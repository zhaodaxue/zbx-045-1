export interface QueueItem {
  queueNumber: number;
  nickname: string;
  description: string;
}

export interface StationData {
  current: QueueItem | null;
  queue: QueueItem[];
  completedToday: number;
}

export interface AppData {
  stations: {
    A: StationData;
    B: StationData;
  };
  nextQueueNumber: number;
}

export interface StationResponse {
  id: string;
  current: QueueItem | null;
  waitCount: number;
  estimatedMinutes: number;
  completedToday: number;
  queue: QueueItem[];
}

export interface ReserveRequest {
  stationId: "A" | "B";
  nickname: string;
  description: string;
}

export interface ReserveResponse {
  queueNumber: number;
  stationId: string;
  message: string;
}

export interface CompleteRequest {
  stationId: "A" | "B";
}

export interface CompleteResponse {
  success: boolean;
  nextInLine: QueueItem | null;
}
