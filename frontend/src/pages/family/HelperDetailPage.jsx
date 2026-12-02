import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getHelperDetail, sendSelectRequest } from "../../api/family";
import { Badge } from "../../components/Badge";
import { formatDistance, formatINR } from "../../utils/format";

export const HelperDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [helper, setHelper] = useState(null);
  const [offeredPay, setOfferedPay] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getHelperDetail(id)
      .then((res) => {
        const h = res.data?.data?.helper;
        setHelper(h);
        if (h?.expectedMonthlyPay) setOfferedPay(h.expectedMonthlyPay);
      })
      .catch((err) => toast.error(err.message));
  }, [id]);

  const handleSelect = async () => {
    setSending(true);
    try {
      await sendSelectRequest({
        helperId: helper._id,
        tasksRequested: helper.skills || [],
        offeredPay: Number(offeredPay) || helper.expectedMonthlyPay || 0,
      });
      toast.success(t("helpers.requestSent"));
      navigate("/family/requests");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  if (!helper) return <div className="p-6 text-sm text-slate-600">{t("helpers.loadingDetail")}</div>;

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{helper.name}</h1>
            <p className="text-xs text-slate-600">
              {formatDistance(helper.distanceMeters, t)} {t("helpers.away")} • ★{" "}
              {helper.ratingAvg || t("helpers.new")} ({helper.ratingCount || 0})
            </p>
          </div>
          <Badge idChecked={helper.badges?.idChecked} vouched={helper.badges?.vouched} />
        </div>

        {helper.bio && <p className="mt-3 text-sm text-slate-700">{helper.bio}</p>}

        <div className="mt-4 space-y-1 text-sm text-slate-700">
          <p>
            <strong>{t("helpers.skillsLabel")}:</strong>{" "}
            {(helper.skills || []).map((s) => t(`skills.${s}`, s)).join(", ")}
          </p>
          <p>
            <strong>{t("helpers.languagesLabel")}:</strong>{" "}
            {(helper.languages || []).map((l) => t(`languages.${l}`, l)).join(", ")}
          </p>
          <p>
            <strong>{t("helpers.expectedLabel")}:</strong> {formatINR(helper.expectedMonthlyPay)}
            {t("helpers.perMonth")}
          </p>
          <p>
            <strong>{t("helpers.nearbyHomesServed")}:</strong> {helper.nearbyHomesCount || 0}
          </p>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-700">
            {t("helpers.offeredMonthlyAmount")}
          </label>
          <input
            type="number"
            value={offeredPay}
            onChange={(e) => setOfferedPay(e.target.value)}
            className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3"
          />
        </div>

        <button
          type="button"
          disabled={sending}
          onClick={handleSelect}
          className="mt-5 min-h-[50px] w-full rounded-xl bg-[#0F766E] px-4 text-base font-bold text-white"
        >
          {sending ? t("common.sending") : t("helpers.selectHelper")}
        </button>
      </div>
    </div>
  );
};
