import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import { getEngagementQr } from "../../api/engagement";

export const QrPage = () => {
  const { engagementId } = useParams();
  const [qrToken, setQrToken] = useState("");

  useEffect(() => {
    getEngagementQr(engagementId)
      .then((res) => setQrToken(res.data?.data?.qrToken || ""))
      .catch((err) => toast.error(err.message));
  }, [engagementId]);

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Permanent Attendance QR</h1>
        <p className="mt-1 text-xs text-slate-600">
          Increase screen brightness so the helper can scan. Location is checked automatically on scan.
        </p>
        <div className="mt-6 flex justify-center">
          {qrToken ? <QRCodeSVG value={qrToken} size={220} /> : <p className="text-sm text-slate-500">Loading QR...</p>}
        </div>
        {qrToken && <p className="mt-4 break-all font-mono text-xs text-slate-500">{qrToken}</p>}
      </div>
    </div>
  );
};