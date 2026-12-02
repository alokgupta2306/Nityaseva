import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminPayments } from "../../api/admin";
import { formatINR, formatKolkataDateTime } from "../../utils/format";

export const PaymentsLogPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  useEffect(() => {
    getAdminPayments()
      .then((r) => setList(r.data?.data?.payments || []))
      .catch((err) => toast.error(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.paymentsLogTitle")}</h1>
      {list.length === 0 ? (
        <p className="rounded-2xl border bg-white p-5 text-sm text-slate-600">
          {t("admin.noPayments")}
        </p>
      ) : (
        list.map((p) => (
          <div key={p._id} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            <p className="font-bold uppercase text-slate-900">
              {t(`recordPayment.${p.method}`, p.method)} (
              {p.type === "tip" ? t("recordPayment.optionalTip") : t("recordPayment.monthlyPayment")}) —{" "}
              {formatINR(p.amount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {formatKolkataDateTime(p.recordedAt)} {p.note ? `• ${p.note}` : ""}
            </p>
          </div>
        ))
      )}
    </div>
  );
};
