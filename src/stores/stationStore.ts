import { create } from "zustand";
import type { StationInfo, ReserveResponse } from "../types";

interface StationState {
  stations: StationInfo[];
  loading: boolean;
  reserveResult: ReserveResponse | null;
  fetchStations: () => Promise<void>;
  reserve: (
    stationId: "A" | "B",
    nickname: string,
    description: string
  ) => Promise<void>;
  complete: (stationId: "A" | "B") => Promise<void>;
  reset: () => Promise<void>;
  clearReserveResult: () => void;
}

export const useStationStore = create<StationState>((set) => ({
  stations: [],
  loading: false,
  reserveResult: null,

  fetchStations: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/stations");
      const data = await res.json();
      set({ stations: data.stations, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  reserve: async (stationId, nickname, description) => {
    const res = await fetch("/api/stations/reserve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stationId, nickname, description }),
    });
    const data: ReserveResponse = await res.json();
    set({ reserveResult: data });
    const stationsRes = await fetch("/api/stations");
    const stationsData = await stationsRes.json();
    set({ stations: stationsData.stations });
  },

  complete: async (stationId) => {
    await fetch("/api/stations/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stationId }),
    });
    const res = await fetch("/api/stations");
    const data = await res.json();
    set({ stations: data.stations });
  },

  reset: async () => {
    await fetch("/api/stations/reset", {
      method: "POST",
    });
    const res = await fetch("/api/stations");
    const data = await res.json();
    set({ stations: data.stations });
  },

  clearReserveResult: () => set({ reserveResult: null }),
}));
