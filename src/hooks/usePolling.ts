import { useEffect, useState } from "react";

export function useStationsPolling(interval = 5000) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return tick;
}
