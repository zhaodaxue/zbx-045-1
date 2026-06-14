import type { QueueItem } from "../types";
import { hasCommonSubstring } from "../utils/similarity";
import { X, Bike, Sparkles } from "lucide-react";

interface QueueSidebarProps {
  stationId: string;
  queue: QueueItem[];
  current: QueueItem | null;
  highlightDescription: string | null;
  onClose: () => void;
}

function isSimilar(target: string | null, description: string): boolean {
  if (!target || target.length < 2) return false;
  return hasCommonSubstring(target, description);
}

export default function QueueSidebar({
  stationId,
  queue,
  current,
  highlightDescription,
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
          {highlightDescription && (
            <div className="mt-3 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              已标记与您输入的故障描述相似的案例
            </div>
          )}
        </div>

        <div className="p-6">
          {current && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-stone-400 mb-3">
                当前维修中
              </h3>
              <div
                className={`rounded-xl p-4 border-2 transition-colors
                  ${
                    isSimilar(highlightDescription, current.description)
                      ? "bg-amber-50 border-amber-300"
                      : "bg-emerald-50 border-emerald-200"
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-lg font-bold font-serif
                      ${
                        isSimilar(highlightDescription, current.description)
                          ? "text-amber-800"
                          : "text-emerald-800"
                      }`}
                  >
                    #{current.queueNumber}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isSimilar(highlightDescription, current.description) && (
                      <span className="px-2 py-0.5 bg-amber-200 text-amber-800 text-xs rounded-full font-medium inline-flex items-center gap-0.5">
                        <Sparkles className="w-3 h-3" />
                        相似
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full font-medium
                        ${
                          isSimilar(highlightDescription, current.description)
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-200 text-emerald-800"
                        }`}
                    >
                      维修中
                    </span>
                  </div>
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
              {queue.map((item, index) => {
                const similar = isSimilar(
                  highlightDescription,
                  item.description
                );
                return (
                  <div
                    key={item.queueNumber}
                    className={`rounded-xl p-4 transition-colors
                      ${
                        similar
                          ? "bg-amber-50 border-2 border-amber-200 hover:bg-amber-100/60"
                          : "bg-stone-50 hover:bg-stone-100 border-2 border-transparent"
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-lg font-bold font-serif
                          ${similar ? "text-amber-800" : "text-stone-700"}`}
                      >
                        #{item.queueNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {similar && (
                          <span className="px-2 py-0.5 bg-amber-200 text-amber-800 text-xs rounded-full font-medium inline-flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3" />
                            相似
                          </span>
                        )}
                        <span className="text-xs text-stone-400">
                          第 {index + 1} 位等待
                        </span>
                      </div>
                    </div>
                    <p className="text-stone-800 font-medium">{item.nickname}</p>
                    <p className="text-sm text-stone-500 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
