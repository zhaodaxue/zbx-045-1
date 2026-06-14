import { create } from "zustand";
import type { StationInfo, ReserveResponse } from "../types";

interface StationState {
  stations: StationInfo[];
  loading: boolean;
  reserveResult: ReserveResponse | null;
  reserveError: string | null;
  reserveFormOpen: boolean;
  preselectedStationId: "A" | "B" | null;
  highlightDescription: string | null;
  fetchStations: () => Promise<void>;
  reserve: (
    stationId: "A" | "B",
    nickname: string,
    description: string
  ) => Promise<boolean>;
  complete: (stationId: "A" | "B") => Promise<void>;
  reset: () => Promise<void>;
  clearReserveResult: () => void;
  openReserveForm: (preselectedStationId?: "A" | "B") => void;
  closeReserveForm: () => void;
  setHighlightDescription: (text: string | null) => void;
}

export const useStationStore = create<StationState>((set) => ({
  stations: [],
  loading: false,
  reserveResult: null,
  reserveError: null,
  reserveFormOpen: false,
  preselectedStationId: null,
  highlightDescription: null,

  fetchStations: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/stations");
      if (!res.ok) throw new Error("加载失败");
      const data = await res.json();
      set({ stations: data.stations, loading: false });
    } catch {
      set({ loading: false, stations: [] });
    }
  },

  reserve: async (stationId, nickname, description) => {
    set({ reserveResult: null, reserveError: null });
    try {
      const res = await fetch("/api/stations/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stationId, nickname, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({ reserveError: data.error || "预约失败" });
        return false;
      }
      set({ reserveResult: data as ReserveResponse });
      const stationsRes = await fetch("/api/stations");
      const stationsData = await stationsRes.json();
      set({ stations: stationsData.stations });
      return true;
    } catch {
      set({ reserveError: "网络错误，预约失败" });
      return false;
    }
  },

  complete: async (stationId) => {
    try {
      await fetch("/api/stations/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stationId }),
      });
      const res = await fetch("/api/stations");
      const data = await res.json();
      set({ stations: data.stations });
    } catch {
      // ignore
    }
  },

  reset: async () => {
    try {
      await fetch("/api/stations/reset", {
        method: "POST",
      });
      const res = await fetch("/api/stations");
      const data = await res.json();
      set({ stations: data.stations, highlightDescription: null });
    } catch {
      // ignore
    }
  },

  clearReserveResult: () => set({ reserveResult: null, reserveError: null }),

  openReserveForm: (preselectedStationId) => {
    set({
      reserveFormOpen: true,
      preselectedStationId: preselectedStationId || null,
      highlightDescription: null,
    });
  },

  closeReserveForm: () => {
    set({
      reserveFormOpen: false,
      preselectedStationId: null,
    });
  },

  setHighlightDescription: (text) => {
    set({ highlightDescription: text });
  },
}));
