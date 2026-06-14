import type { QueueItem } from "../types";
import { X, Bike } from "lucide-react";

interface QueueSidebarProps {
  stationId: string;
  queue: QueueItem[];
  current: QueueItem | null;
  onClose: () => void;
}

export default function QueueSidebar({
  stationId,
  queue,
  current,
  onClose,
}: QueueSidebarProps) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="absolute inset-0 bg-stone-900/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white shadow-2xl overflow-y-auto animate-slide-in">
        <div className="sticky top-0 bg-white z-10 px-6 py-5 border-b border-stone-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-800 rounded-xl flex items-center justify-center">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-stone-800 font-serif">
                工位 {stationId} 队列
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {current && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-stone-400 mb-3">
                当前维修中
              </h3>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-bold text-emerald-800 font-serif">
                    #{current.queueNumber}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 text-xs rounded-full font-medium">
                    维修中
                  </span>
                </div>
                <p className="text-stone-800 font-medium">{current.nickname}</p>
                <p className="text-sm text-stone-500 mt-1">
                  {current.description}
                </p>
              </div>
            </div>
          )}

          <h3 className="text-sm font-medium text-stone-400 mb-3">
            等待队列（{queue.length} 人）
          </h3>

          {queue.length === 0 ? (
            <div className="text-center py-8 text-stone-400">
              <p className="text-lg">暂无等待</p>
              <p className="text-sm mt-1">队列空空如也</p>
            </div>
          ) : (
            <div className="space-y-2">
              {queue.map((item, index) => (
                <div
                  key={item.queueNumber}
                  className="bg-stone-50 rounded-xl p-4 hover:bg-stone-100 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-lg font-bold text-stone-700 font-serif">
                      #{item.queueNumber}
                    </span>
                    <span className="text-xs text-stone-400">
                      第 {index + 1} 位等待
                    </span>
                  </div>
                  <p className="text-stone-800 font-medium">{item.nickname}</p>
                  <p className="text-sm text-stone-500 mt-0.5">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
