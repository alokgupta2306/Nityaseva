import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getStatementDetail, recordPayment } from "../../api/payment";
import { formatINR } from "../../utils/format";

export const RecordPaymentPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [statement, setStatement] = useState(null);
  const [method, setMethod] = useState("upi");
  const [type, setType] = useState("payment");
  const [amount, setAmount] = useState("");

  const load = useCallback(() => {
    getStatementDetail(id)
      .then((res) => setStatement(res.data?.data?.statement || null))
      .catch((err) => toast.error(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await recordPayment(id, { method, type, amount: Number(amount) });
      setAmount("");
      toast.success(t("recordPayment.recordedToast"));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      {statement && (
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
          <p className="font-bold">
            {t("statements.due")}: {formatINR(statement.totalDue)} | {t("statements.paid")}:{" "}
            {formatINR(statement.totalPaid)}
          </p>
          <p className="mt-1 font-semibold text-amber-800">
            {t("statements.pending")}: {formatINR(statement.pending)}
          </p>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-bold text-slate-900">{t("recordPayment.title")}</h1>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setMethod("cash")} className={`min-h-[46px] rounded-xl border font-bold ${method === "cash" ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"}`}>
            {t("recordPayment.cash")}
          </button>
          <button type="button" onClick={() => setMethod("upi")} className={`min-h-[46px] rounded-xl border font-bold ${method === "upi" ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"}`}>
            {t("recordPayment.upi")}
          </button>
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("recordPayment.entryType")}</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3">
            <option value="payment">{t("recordPayment.monthlyPayment")}</option>
            <option value="tip">{t("recordPayment.optionalTip")}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("recordPayment.amountReceived")}</label>
          <input type="number" required min={1} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          {t("recordPayment.saveRecord")}
        </button>
      </form>
    </div>
  );
};
