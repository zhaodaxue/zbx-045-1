import { useEffect, useState } from "react";
import { useStationStore } from "../stores/stationStore";
import { useStationsPolling } from "../hooks/usePolling";
import StationCard from "../components/StationCard";
import { ReserveForm, ReserveModal as ReserveResultModal } from "../components/ReserveModal";
import QueueSidebar from "../components/QueueSidebar";
import { Wrench, Plus, RotateCcw } from "lucide-react";

export default function Home() {
  const { stations, fetchStations, reset } = useStationStore();
  const [showForm, setShowForm] = useState(false);
  const [openQueueId, setOpenQueueId] = useState<string | null>(null);
  const tick = useStationsPolling(5000);

  useEffect(() => {
    fetchStations();
  }, [tick, fetchStations]);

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
              onClick={() => setShowForm(true)}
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

      {showForm && <ReserveForm onClose={() => setShowForm(false)} />}
      <ReserveResultModal />

      {openStation && (
        <QueueSidebar
          stationId={openStation.id}
          queue={openStation.queue}
          current={openStation.current}
          onClose={() => setOpenQueueId(null)}
        />
      )}
    </div>
  );
}
