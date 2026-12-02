import { useState } from "react";
import toast from "react-hot-toast";
import { sendBroadcast } from "../../api/admin";

export const BroadcastPage = () => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [society, setSociety] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await sendBroadcast({
        title,
        body,
        society: society.trim() || undefined,
      });
      toast.success(`Broadcast sent to ${res.data?.data?.recipientCount || 0} users`);
      setTitle("");
      setBody("");
      setSociety("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Broadcast Notice</h1>
      <form onSubmit={handleSend} className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <input
          required
          placeholder="Notice title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3"
        />
        <textarea
          required
          placeholder="Message body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="min-h-[88px] w-full rounded-xl border border-slate-300 p-3"
        />
        <input
          placeholder="Housing society filter (optional)"
          value={society}
          onChange={(e) => setSociety(e.target.value)}
          className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3"
        />
        <button
          type="submit"
          disabled={sending}
          className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white"
        >
          {sending ? "Sending..." : "Send Broadcast"}
        </button>
      </form>
    </div>
  );
};