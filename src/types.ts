export interface QueueItem {
  queueNumber: number;
  nickname: string;
  description: string;
}

export interface StationInfo {
  id: string;
  current: QueueItem | null;
  waitCount: number;
  estimatedMinutes: number;
  completedToday: number;
  queue: QueueItem[];
}

export interface StationsResponse {
  stations: StationInfo[];
}

export interface ReserveResponse {
  queueNumber: number;
  stationId: string;
  message: string;
}
