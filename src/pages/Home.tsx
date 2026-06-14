import { useEffect, useMemo, useState } from "react";
import { useStationStore } from "../stores/stationStore";
import { useStationsPolling } from "../hooks/usePolling";
import StationCard from "../components/StationCard";
import { ReserveForm, ReserveModal as ReserveResultModal } from "../components/ReserveModal";
import QueueSidebar from "../components/QueueSidebar";
import type { StationInfo } from "../types";
import clsx from "clsx";
import {
  Wrench, Plus, RotateCcw, ThumbsUp, Clock, Users, ArrowRight } from "lucide-react";

function getRecommendedStation(stations: StationInfo[]): "A" | "B" | null {
  const sA = stations.find((s) => s.id === "A");
  const sB = stations.find((s) => s.id === "B");
  if (!sA || !sB) return null;

  const qA = sA.queue.length;
  const qB = sB.queue.length;
  const freeA = qA < 3;
  const freeB = qB < 3;

  if (freeA && !freeB) return "A";
  if (freeB && !freeA) return "B";
  if (freeA && freeB) {
    if (qA < qB) return "A";
    if (qB < qA) return "B";
    return null;
  }
  return null;
}

export default function Home() {
  const {
    stations,
    fetchStations,
    reset,
    reserveFormOpen,
    highlightDescription,
    openReserveForm,
  } = useStationStore();
  const [openQueueId, setOpenQueueId] = useState<string | null>(null);
  const tick = useStationsPolling(5000);

  useEffect(() => {
    fetchStations();
  }, [tick, fetchStations]);

  const recommended = useMemo(
    () => getRecommendedStation(stations),
    [stations]
  );
  const stationA = stations.find((s) => s.id === "A");
  const stationB = stations.find((s) => s.id === "B");
  const openStation = stations.find((s) => s.id === openQueueId);

  return (
    <div className="min-h-screen bg-[#f5f0e8]">
      <header className="bg-emerald-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-700 rounded-xl flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-serif tracking-wide">
                自行车维修工位预约
              </h1>
              <p className="text-emerald-300 text-xs">街道便民服务点</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => reset()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-emerald-200 text-sm
                rounded-lg hover:bg-emerald-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              重置
            </button>
            <button
              onClick={() => openReserveForm()}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-white text-emerald-900
                font-semibold rounded-xl shadow-lg hover:shadow-xl
                active:translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              预约维修
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {stations.length >= 2 && (
          <div className="mb-6 bg-white rounded-2xl border-2 border-stone-200 shadow-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-stone-600 font-serif">
                工位实时对比
              </h2>
              {recommended && (
                <span className="text-xs text-stone-400 flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  推荐更优工位已标注
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["A", "B"] as const).map((id) => {
                const s = id === "A" ? stationA : stationB;
                if (!s) return null;
                const isRecommended = recommended === id;
                const isOverloaded = s.queue.length >= 3;
                return (
                  <div
                    key={id}
                    className={clsx(
                      "relative rounded-xl p-4 border-2 transition-all",
                      isRecommended
                        ? "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-300 shadow-emerald-100 shadow-md"
                        : isOverloaded
                        ? "bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200"
                        : "bg-stone-50 border-stone-200"
                    )}
                  >
                    {isRecommended && (
                      <button
                        onClick={() => openReserveForm(id)}
                        className="absolute -top-2.5 -right-2.5 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-1 z-10"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        推荐
                      </button>
                    )}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={clsx(
                            "w-9 h-9 rounded-lg flex items-center justify-center",
                            isRecommended
                              ? "bg-emerald-700"
                              : isOverloaded
                              ? "bg-orange-500"
                              : "bg-stone-600"
                          )}
                        >
                          <span className="text-white font-bold text-sm">
                            {id}
                          </span>
                        </div>
                        <span className="font-serif font-bold text-stone-700">
                          工位 {id}
                        </span>
                      </div>
                      {s.current ? (
                        <span className="text-xs text-stone-500">维修中</span>
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium">
                          空闲
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <Users className={clsx("w-4 h-4", isOverloaded ? "text-orange-500" : "text-stone-400")} />
                        <span className="text-sm text-stone-700">
                          等待 <strong className="font-serif">{s.queue.length}</strong> 人
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className={clsx("w-4 h-4", isOverloaded ? "text-orange-500" : "text-stone-400")} />
                        <span className="text-sm text-stone-700">
                          约 <strong className="font-serif">{s.estimatedMinutes}</strong> 分钟
                        </span>
                      </div>
                    </div>
                    {isRecommended && (
                      <button
                        onClick={() => openReserveForm(id)}
                        className="mt-3 w-full text-sm flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-700 text-white py-1.5 hover:bg-emerald-600 active:translate-y-px transition-all"
                      >
                        立即预约工位{id}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stations.map((station) => (
            <StationCard
              key={station.id}
              station={station}
              onOpenQueue={setOpenQueueId}
            />
          ))}
        </div>

        {stations.length === 0 && (
          <div className="text-center py-16 text-stone-400">
            <p className="text-lg">加载工位信息中…</p>
          </div>
        )}
      </main>

      <footer className="text-center py-6 text-stone-400 text-xs">
        街道便民服务点 · 自行车维修工位预约系统
      </footer>

      {reserveFormOpen && <ReserveForm />}
      <ReserveResultModal />

      {openStation && (
        <QueueSidebar
          stationId={openStation.id}
          queue={openStation.queue}
          current={openStation.current}
          highlightDescription={highlightDescription}
          onClose={() => setOpenQueueId(null)}
        />
      )}
    </div>
  );
}
