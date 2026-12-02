import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getAdminHelpers,
  getAdminFamilies,
  setUserStatus,
  getAdminEngagements,
  getAdminVisits,
  getAdminStatements,
  getAdminPayments,
  sendBroadcast,
  getAdminSettings,
  updateAdminSettings,
  getAuditLogs,
} from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR, formatKolkataDateTime } from "../../utils/format";

export const AdminHelpersPage = () => {
  const [list, setList] = useState([]);
  const load = () => getAdminHelpers().then((r) => setList(r.data?.data?.helpers || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const toggleSuspend = async (u) => {
    await setUserStatus(u._id, u.status === "suspended" ? "active" : "suspended");
    toast.success("Updated status");
    load();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Helpers Directory</h1>
      {list.map((h) => (
        <div key={h._id} className="flex items-center justify-between rounded-2xl border bg-white p-4">
          <div>
            <p className="font-bold">{h.name} ({h.user?.username})</p>
            <p className="text-xs text-slate-600">Verification: {h.verificationStatus} • Pay: {formatINR(h.expectedMonthlyPay)}</p>
          </div>
          <button type="button" onClick={() => toggleSuspend(h.user)} className="rounded-xl border px-3 py-1.5 text-xs font-bold">
            {h.user?.status === "suspended" ? "Activate" : "Suspend"}
          </button>
        </div>
      ))}
    </div>
  );
};

export const AdminFamiliesPage = () => {
  const [list, setList] = useState([]);
  useEffect(() => { getAdminFamilies().then((r) => setList(r.data?.data?.families || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Families Directory</h1>
      {list.map((f) => (
        <div key={f._id} className="rounded-2xl border bg-white p-4">
          <p className="font-bold">{f.name} ({f.user?.username})</p>
          <p className="text-xs text-slate-600">{f.addressText}</p>
        </div>
      ))}
    </div>
  );
};

export const AdminEngagementsPage = () => {
  const [list, setList] = useState([]);
  useEffect(() => { getAdminEngagements().then((r) => setList(r.data?.data?.engagements || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Engagements</h1>
      {list.map((e) => (
        <div key={e._id} className="flex items-center justify-between rounded-2xl border bg-white p-4">
          <div>
            <p className="font-bold">{e.family?.name} ↔ {e.helper?.name}</p>
            <p className="text-xs text-slate-600">Fee: {formatINR(e.monthlyFee)}</p>
          </div>
          <StatusChip status={e.status} />
        </div>
      ))}
    </div>
  );
};

export const AdminVisitsLogPage = () => {
  const [list, setList] = useState([]);
  useEffect(() => { getAdminVisits().then((r) => setList(r.data?.data?.visits || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Visits Log</h1>
      {list.map((v) => (
        <div key={v._id} className="rounded-2xl border bg-white p-4 text-xs">
          <p className="font-bold text-sm">{v.date} — {v.helper?.name} @ {v.family?.name}</p>
          <p>Distance: {v.distanceMeters}m • Valid: {String(v.valid)} • {formatKolkataDateTime(v.scanAt)}</p>
        </div>
      ))}
    </div>
  );
};

export const AdminStatementsPage = () => {
  const [list, setList] = useState([]);
  useEffect(() => { getAdminStatements().then((r) => setList(r.data?.data?.statements || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Monthly Statements</h1>
      {list.map((s) => (
        <div key={s._id} className="flex items-center justify-between rounded-2xl border bg-white p-4">
          <p className="text-sm font-bold">{s.month} • Due: {formatINR(s.totalDue)} • Pending: {formatINR(s.pending)}</p>
          <StatusChip status={s.status} />
        </div>
      ))}
    </div>
  );
};

export const AdminPaymentsLogPage = () => {
  const [list, setList] = useState([]);
  useEffect(() => { getAdminPayments().then((r) => setList(r.data?.data?.payments || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold">Recorded Payments</h1>
      {list.map((p) => (
        <div key={p._id} className="rounded-2xl border bg-white p-4 text-sm">
          <p className="font-bold uppercase">{p.method} ({p.type}) — {formatINR(p.amount)}</p>
          <p className="text-xs text-slate-500">{formatKolkataDateTime(p.recordedAt)} {p.note ? `• ${p.note}` : ""}</p>
        </div>
      ))}
    </div>
  );
};

export const AdminBroadcastPage = () => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [society, setSociety] = useState("");

  const handleSend = async (e) => {
    e.preventDefault();
    const res = await sendBroadcast({ title, body, society: society || undefined });
    toast.success(`Sent to ${res.data?.data?.recipientCount || 0} users`);
    setTitle("");
    setBody("");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <form onSubmit={handleSend} className="space-y-3 rounded-2xl border bg-white p-5">
        <h1 className="text-xl font-bold">Send Broadcast</h1>
        <input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-[44px] w-full rounded-xl border px-3" />
        <textarea required placeholder="Message body" value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[80px] w-full rounded-xl border p-3" />
        <input placeholder="Society filter (optional)" value={society} onChange={(e) => setSociety(e.target.value)} className="min-h-[44px] w-full rounded-xl border px-3" />
        <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#0F766E] font-bold text-white">Send</button>
      </form>
    </div>
  );
};

export const AdminSettingsPage = () => {
  const [qrRadiusMeters, setQrRadiusMeters] = useState(100);
  const [noticeDays, setNoticeDays] = useState(3);
  const [disputeWindowHours, setDisputeWindowHours] = useState(48);
  const [visitAutocloseHours, setVisitAutocloseHours] = useState(4);

  useEffect(() => {
    getAdminSettings().then((r) => {
      const map = Object.fromEntries((r.data?.data?.settings || []).map((s) => [s.key, s.value]));
      if (map.qrRadiusMeters != null) setQrRadiusMeters(map.qrRadiusMeters);
      if (map.noticeDays != null) setNoticeDays(map.noticeDays);
      if (map.disputeWindowHours != null) setDisputeWindowHours(map.disputeWindowHours);
      if (map.visitAutocloseHours != null) setVisitAutocloseHours(map.visitAutocloseHours);
    }).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateAdminSettings({
      qrRadiusMeters: Number(qrRadiusMeters),
      noticeDays: Number(noticeDays),
      disputeWindowHours: Number(disputeWindowHours),
      visitAutocloseHours: Number(visitAutocloseHours),
    });
    toast.success("Platform settings updated");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <form onSubmit={handleSave} className="space-y-3 rounded-2xl border bg-white p-5">
        <h1 className="text-xl font-bold">Pilot Rules & Thresholds</h1>
        <div>
          <label className="text-xs font-semibold">QR Radius (meters)</label>
          <input type="number" value={qrRadiusMeters} onChange={(e) => setQrRadiusMeters(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </div>
        <div>
          <label className="text-xs font-semibold">Notice Period (days)</label>
          <input type="number" value={noticeDays} onChange={(e) => setNoticeDays(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </div>
        <div>
          <label className="text-xs font-semibold">Dispute Window (hours)</label>
          <input type="number" value={disputeWindowHours} onChange={(e) => setDisputeWindowHours(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </div>
        <div>
          <label className="text-xs font-semibold">Visit Auto-Close (hours)</label>
          <input type="number" value={visitAutocloseHours} onChange={(e) => setVisitAutocloseHours(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </div>
        <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#0F766E] font-bold text-white">Save Settings</button>
      </form>
    </div>
  );
};

export const AdminAuditLogPage = () => {
  const [logs, setLogs] = useState([]);
  useEffect(() => { getAuditLogs().then((r) => setLogs(r.data?.data?.logs || [])).catch(() => {}); }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-2 px-4 py-6">
      <h1 className="text-2xl font-bold">Audit Log</h1>
      {logs.map((l) => (
        <div key={l._id} className="rounded-xl border bg-white p-3 text-xs">
          <span className="font-bold">{l.action}</span> on {l.targetType} ({l.targetId}) by {l.admin?.username} • {formatKolkataDateTime(l.at)}
        </div>
      ))}
    </div>
  );
};