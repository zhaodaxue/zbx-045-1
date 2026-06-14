import { useEffect, useMemo, useState } from "react";
import { useStationStore } from "../stores/stationStore";
import { useDebounce } from "../hooks/useDebounce";
import { hasCommonSubstring, maskNickname, type SimilarCase } from "../utils/similarity";
import { X, Bike, AlertCircle, Tag, FileText } from "lucide-react";

export function ReserveModal() {
  const reserveResult = useStationStore((s) => s.reserveResult);
  const reserveError = useStationStore((s) => s.reserveError);
  const clearReserveResult = useStationStore((s) => s.clearReserveResult);

  const handleClose = () => {
    clearReserveResult();
  };

  if (!reserveResult && !reserveError) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {reserveError ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-stone-800 font-serif mb-2">
              预约失败
            </h3>
            <p className="text-sm text-red-600 mb-4">{reserveError}</p>
            <button
              onClick={handleClose}
              className="px-6 py-2 bg-stone-700 text-white rounded-lg hover:bg-stone-600 transition-colors"
            >
              知道了
            </button>
          </div>
        ) : (
          reserveResult && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-800 font-serif mb-2">
                预约成功！
              </h3>
              <div className="bg-emerald-50 rounded-xl p-4 mb-4">
                <p className="text-4xl font-bold text-emerald-800 font-serif">
                  #{reserveResult.queueNumber}
                </p>
                <p className="text-sm text-emerald-600 mt-1">您的排队序号</p>
              </div>
              <p className="text-sm text-stone-500">
                工位 {reserveResult.stationId} · 请留意叫号
              </p>
              <button
                onClick={handleClose}
                className="mt-4 px-6 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                知道了
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

export function ReserveForm() {
  const stations = useStationStore((s) => s.stations);
  const preselectedStationId = useStationStore((s) => s.preselectedStationId);
  const reserve = useStationStore((s) => s.reserve);
  const closeReserveForm = useStationStore((s) => s.closeReserveForm);
  const setHighlightDescription = useStationStore(
    (s) => s.setHighlightDescription
  );

  const [stationId, setStationId] = useState<"A" | "B">("A");
  const [nickname, setNickname] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedStationId) {
      setStationId(preselectedStationId);
    } else {
      setStationId("A");
    }
    setNickname("");
    setDescription("");
    setHighlightDescription(null);
    setLocalError(null);
  }, [preselectedStationId, setHighlightDescription]);

  const debouncedDescription = useDebounce(description, 300);

  useEffect(() => {
    const text = debouncedDescription.trim();
    if (text.length >= 2) {
      setHighlightDescription(text);
    } else {
      setHighlightDescription(null);
    }
  }, [debouncedDescription, setHighlightDescription]);

  const similarCases = useMemo<SimilarCase[]>(() => {
    const query = debouncedDescription.trim();
    if (query.length < 2) return [];
    const results: SimilarCase[] = [];
    for (const s of stations) {
      if (s.current && hasCommonSubstring(query, s.current.description)) {
        results.push({
          queueNumber: s.current.queueNumber,
          nicknameMasked: maskNickname(s.current.nickname),
          stationId: s.id,
          description: s.current.description,
        });
      }
      for (const item of s.queue) {
        if (hasCommonSubstring(query, item.description)) {
          results.push({
            queueNumber: item.queueNumber,
            nicknameMasked: maskNickname(item.nickname),
            stationId: s.id,
            description: item.description,
          });
        }
      }
    }
    return results.slice(0, 2);
  }, [debouncedDescription, stations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNick = nickname.trim();
    const trimmedDesc = description.trim();
    if (!trimmedNick || !trimmedDesc) {
      setLocalError("请填写完整信息");
      return;
    }
    setSubmitting(true);
    setLocalError(null);
    try {
      const success = await reserve(stationId, trimmedNick, trimmedDesc);
      if (success) {
        setNickname("");
        setDescription("");
        setHighlightDescription(null);
        closeReserveForm();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    closeReserveForm();
  };

  const handleCaseClick = (caseStationId: string) => {
    if (caseStationId === "A" || caseStationId === "B") {
      setStationId(caseStationId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
        onClick={handleClose}
      />
      <form
        onSubmit={handleSubmit}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-stone-800 font-serif mb-5">
          预约维修工位
        </h3>

        <div className="mb-5">
          <label className="block text-sm font-medium text-stone-600 mb-2">
            选择工位
          </label>
          <div className="flex gap-3">
            {(["A", "B"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setStationId(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all
                  ${
                    stationId === id
                      ? "bg-emerald-800 text-white shadow-lg scale-105"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
              >
                <Bike className="w-4 h-4" />
                工位 {id}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-stone-600 mb-1.5">
            联系人昵称
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="您的昵称"
            className="w-full px-4 py-2.5 rounded-xl border-2 border-stone-200
              focus:border-emerald-600 focus:outline-none transition-colors
              text-stone-800 placeholder:text-stone-300"
          />
        </div>

        <div className="mb-3">
          <label className="block text-sm font-medium text-stone-600 mb-1.5">
            故障简述
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="请简要描述故障情况，例如：刹车不灵、轮胎漏气"
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border-2 border-stone-200
              focus:border-emerald-600 focus:outline-none transition-colors resize-none
              text-stone-800 placeholder:text-stone-300"
          />
        </div>

        {similarCases.length > 0 && (
          <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-2 text-amber-700 text-xs font-medium">
              <FileText className="w-3.5 h-3.5" />
              发现类似维修案例
            </div>
            <div className="space-y-2">
              {similarCases.map((c, idx) => (
                <button
                  key={`${c.stationId}-${c.queueNumber}-${idx}`}
                  type="button"
                  onClick={() => handleCaseClick(c.stationId)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-all
                    ${
                      stationId === c.stationId
                        ? "bg-amber-100 border-amber-300"
                        : "bg-white border-amber-100 hover:bg-amber-100/60"
                    }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3 h-3 text-amber-600" />
                      <span className="text-xs text-stone-500">
                        序号 #{c.queueNumber}
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium
                        ${
                          stationId === c.stationId
                            ? "bg-emerald-700 text-white"
                            : "bg-stone-200 text-stone-600 hover:bg-stone-300"
                        }`}
                    >
                      工位 {c.stationId}
                      {stationId === c.stationId && " · 已选"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-stone-700">
                      {c.nicknameMasked}
                    </span>
                    <span className="text-xs text-stone-500 truncate">
                      {c.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-stone-400 mt-2 text-center">
              点击案例可自动切换到对应工位
            </p>
          </div>
        )}

        {localError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {localError}
          </div>
        )}

        <button
          type="submit"
          disabled={!nickname.trim() || !description.trim() || submitting}
          className="w-full py-3 bg-emerald-800 text-white font-semibold rounded-xl
            hover:bg-emerald-700 active:translate-y-0.5 transition-all
            disabled:opacity-50 disabled:cursor-not-allowed
            shadow-lg hover:shadow-xl disabled:shadow-none"
        >
          {submitting ? "提交中…" : "提交预约"}
        </button>
      </form>
    </div>
  );
}
