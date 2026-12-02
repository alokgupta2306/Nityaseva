import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { scanQrVisit } from "../../api/visit";
import { useGeolocation } from "../../hooks/useGeolocation";

export const ScanPage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [qrToken, setQrToken] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const scannerRef = useRef(null);
  const readerId = "nityaseva-qr-reader";

  const { coords, accuracy, requestLocation } = useGeolocation();
  const navigate = useNavigate();

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  const verifyAndStartVisit = async (tokenValue) => {
    const cleanToken = String(tokenValue || "").trim();
    if (!cleanToken) {
      toast.error(t("scan.enterTokenError"));
      return;
    }

    const loc = coords || [72.845, 19.228];
    setSubmitting(true);
    try {
      const res = await scanQrVisit({
        qrToken: cleanToken,
        longitude: loc[0],
        latitude: loc[1],
        accuracy,
      });
      const visit = res.data?.data?.visit;
      toast.success(t("scan.verifiedToast"));
      navigate(`/helper/visit/${visit._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors when already stopped
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = async () => {
    if (cameraActive) return;
    try {
      const html5QrCode = new Html5Qrcode(readerId);
      scannerRef.current = html5QrCode;
      setCameraActive(true);

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          setQrToken(decodedText);
          await stopCamera();
          await verifyAndStartVisit(decodedText);
        },
        () => {}
      );
    } catch (err) {
      setCameraActive(false);
      toast.error(err?.message || t("scan.cameraError"));
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    await verifyAndStartVisit(qrToken);
  };

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6 pb-24">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">{t("scan.title")}</h1>
          {engagementId && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-600">
              {engagementId.slice(-6)}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600">
          {t("scan.gpsStatus")}:{" "}
          <span className={coords ? "font-semibold text-green-700" : "text-amber-700"}>
            {coords ? t("map.gpsReady") : t("map.fetchingLocation")}
          </span>
        </p>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          <div id={readerId} className="min-h-[220px] w-full" />
        </div>

        <div className="flex gap-2">
          {!cameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="min-h-[44px] flex-1 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white"
            >
              {t("scan.openCamera")}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="min-h-[44px] flex-1 rounded-xl border border-red-300 bg-red-50 px-3 text-xs font-bold text-red-700"
            >
              {t("scan.stopCamera")}
            </button>
          )}
          <button
            type="button"
            onClick={requestLocation}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-700"
          >
            {t("scan.refreshGps")}
          </button>
        </div>

        <form onSubmit={handleScanSubmit} className="space-y-3 border-t border-slate-100 pt-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t("scan.qrTokenLabel")}
            </label>
            <input
              required
              value={qrToken}
              onChange={(e) => setQrToken(e.target.value)}
              placeholder={t("scan.qrPlaceholder")}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3 font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[50px] w-full rounded-xl bg-[#0F766E] font-bold text-white disabled:opacity-50"
          >
            {submitting ? t("scan.verifying") : t("scan.verifyAndStart")}
          </button>
        </form>
      </div>
    </div>
  );
};
