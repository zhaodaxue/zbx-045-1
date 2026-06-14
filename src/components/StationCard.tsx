import type { StationInfo } from "../types";
import { useStationStore } from "../stores/stationStore";
import { Bike, Clock, CheckCircle, Users } from "lucide-react";

interface StationCardProps {
  station: StationInfo;
  onOpenQueue: (id: string) => void;
}

export default function StationCard({ station, onOpenQueue }: StationCardProps) {
  const complete = useStationStore((s) => s.complete);
  const isOverloaded = station.queue.length >= 3;

  return (
    <div
      className={`relative rounded-2xl p-6 transition-all duration-500 cursor-pointer
        ${isOverloaded
          ? "bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-300 shadow-lg shadow-orange-200/50"
          : "bg-white border-2 border-stone-200 shadow-md hover:shadow-lg hover:border-stone-300"
        }`}
      onClick={() => onOpenQueue(station.id)}
    >
      {isOverloaded && (
        <div className="absolute -top-3 -right-3 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-md">
          排队较多
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center
              ${isOverloaded ? "bg-orange-500" : "bg-emerald-800"}`}
          >
            <Bike className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-stone-800 font-serif">
              工位 {station.id}
            </h2>
            <p className="text-xs text-stone-400">
              {station.current ? "维修中" : "空闲中"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-stone-500 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>今日完成</span>
          </div>
          <span className="text-3xl font-bold text-emerald-800 font-serif">
            {station.completedToday}
          </span>
        </div>
      </div>

      {station.current ? (
        <div className="mb-4 bg-stone-50 rounded-xl p-4">
          <p className="text-sm text-stone-400 mb-1">当前占用者</p>
          <p className="text-lg font-semibold text-stone-800">
            {station.current.nickname}
          </p>
          <p className="text-sm text-stone-500 truncate">
            {station.current.description}
          </p>
          <p className="text-xs text-stone-400 mt-1">
            排队序号 #{station.current.queueNumber}
          </p>
        </div>
      ) : (
        <div className="mb-4 bg-emerald-50 rounded-xl p-4 text-center">
          <p className="text-emerald-700 font-medium">工位空闲，可立即预约</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-stone-400" />
            <span className="text-sm text-stone-600">
              等待 <strong>{station.waitCount}</strong> 人
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-stone-400" />
            <span className="text-sm text-stone-600">
              约 <strong>{station.estimatedMinutes}</strong> 分钟
            </span>
          </div>
        </div>

        {station.current && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              complete(station.id as "A" | "B");
            }}
            className="px-4 py-2 bg-emerald-800 text-white text-sm font-medium rounded-lg
              hover:bg-emerald-700 active:translate-y-0.5 transition-all
              shadow-md hover:shadow-lg"
          >
            完成维修
          </button>
        )}
      </div>

      {station.queue.length > 0 && (
        <div className="mt-3 pt-3 border-t border-stone-100">
          <p className="text-xs text-stone-400 flex items-center gap-1">
            <Users className="w-3 h-3" />
            点击查看 {station.queue.length} 人等待队列 →
          </p>
        </div>
      )}
    </div>
  );
}
