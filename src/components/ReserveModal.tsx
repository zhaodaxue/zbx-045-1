import { useState } from "react";
import { useStationStore } from "../stores/stationStore";
import { X, Bike, AlertCircle } from "lucide-react";

export function ReserveModal() {
  const reserveResult = useStationStore((s) => s.reserveResult);
  const reserveError = useStationStore((s) => s.reserveError);
  const clearReserveResult = useStationStore((s) => s.clearReserveResult);
  const [submitting] = useState(false);

  const handleClose = () => {
    clearReserveResult();
  };

  if (!reserveResult && !reserveError && !submitting) return null;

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
        ) : reserveResult ? (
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
        ) : (
          <div className="py-4 text-center">
            <div className="w-12 h-12 border-4 border-emerald-800 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-4 text-stone-500">正在提交预约…</p>
          </div>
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

export function ReserveForm({
  onClose,
}: {
  onClose: () => void;
}) {
  const [stationId, setStationId] = useState<"A" | "B">("A");
  const [nickname, setNickname] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const reserve = useStationStore((s) => s.reserve);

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
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
      >
        <button
          type="button"
          onClick={onClose}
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

        <div className="mb-5">
          <label className="block text-sm font-medium text-stone-600 mb-1.5">
            故障简述
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="请简要描述故障情况"
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border-2 border-stone-200
              focus:border-emerald-600 focus:outline-none transition-colors resize-none
              text-stone-800 placeholder:text-stone-300"
          />
        </div>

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
