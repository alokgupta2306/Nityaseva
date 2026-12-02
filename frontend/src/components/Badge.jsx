import { ShieldCheck, Award } from "lucide-react";
import { useTranslation } from "react-i18next";

export const Badge = ({ idChecked = false, vouched = false }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap gap-1.5">
      {idChecked && (
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t("idChecked")}
        </span>
      )}
      {vouched && (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
          <Award className="h-3.5 w-3.5" />
          {t("badges.vouched")}
        </span>
      )}
    </div>
  );
};
