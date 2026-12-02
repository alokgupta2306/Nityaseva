import { useEffect, useState } from "react";

export const useCountdown = (startTime) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!startTime) return;
    const startMs = new Date(startTime).getTime();
    const update = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const hrs = String(Math.floor(elapsedSec / 3600)).padStart(2, "0");
  const mins = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, "0");
  const secs = String(elapsedSec % 60).padStart(2, "0");

  return { elapsedSec, formatted: `${hrs}:${mins}:${secs}` };
};