import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";

export const LiveSelfie = ({ label, file, onChange }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setActive(false);
  };

  const startCamera = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setActive(true);
    } catch {
      setError("Camera not available. Please allow camera permission.");
    }
  };

  // open camera directly when the page loads
  useEffect(() => {
    if (!file) startCamera();
    return stopCamera;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // attach the stream once the video element exists
  useEffect(() => {
    if (active && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [active]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onChange(new File([blob], "selfie.jpg", { type: "image/jpeg" }));
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  const retake = () => {
    onChange(null);
    startCamera();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
        <Camera className="h-4 w-4 text-[#0F766E]" />
        <span>{label}</span>
      </label>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {active && !file && (
        <div className="mt-3">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full -scale-x-100 rounded-lg border border-slate-200 bg-black"
          />
          <button
            type="button"
            onClick={capture}
            className="mt-2 min-h-[46px] w-full rounded-xl bg-[#0F766E] font-bold text-white"
          >
            Take selfie
          </button>
        </div>
      )}

      {file && previewUrl && (
        <div className="mt-3">
          <img
            src={previewUrl}
            alt={label}
            className="max-h-56 w-full rounded-lg border border-slate-200 bg-white object-contain"
          />
          <button
            type="button"
            onClick={retake}
            className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retake
          </button>
        </div>
      )}

      {!active && !file && (
        <button
          type="button"
          onClick={startCamera}
          className="mt-3 min-h-[46px] w-full rounded-xl bg-[#0F766E] font-bold text-white"
        >
          Open camera
        </button>
      )}
    </div>
  );
};