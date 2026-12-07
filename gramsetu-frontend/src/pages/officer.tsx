import { useState } from "react";
import { Link } from "react-router-dom";
import { api, type PriceEntry } from "../api";
import { errMsg, todayISO, useAsync, useMeta } from "../hooks";
import {
  Alert, Empty, Field, Icon, IconButton, Loading, SelectField, SoftButton, StatCard, TextAreaField, fmtDate, rupees, timeAgo,
} from "../ui";
import { PriceChart, priceSeries } from "./Prices";

/* ---------- price form (add + edit) ---------- */
function PriceForm({ editing, onDone }: { editing: PriceEntry | null; onDone: () => void }) {
  const meta = useMeta();
  const blank = { crop: "", market: "", price: "", date: todayISO() };
  const [form, setForm] = useState(editing ? { crop: editing.crop, market: editing.market, price: String(editing.price), date: editing.date } : blank);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const set = (k: keyof typeof blank) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (editing) await api.updatePrice(editing.id, form); else await api.createPrice(form);
      setMsg({ kind: "success", text: editing ? "Price updated." : "Price saved." });
      if (!editing) setForm({ ...blank, crop: form.crop, market: form.market });
      onDone();
    } catch (x) {
      setMsg({ kind: "error", text: errMsg(x) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="soft-card admin-form" onSubmit={submit}>
      <div className="card-title-row">
        <div><span className="kicker">Daily market data</span><h2>{editing ? "Edit price entry" : "Update crop price"}</h2></div>
        <IconButton icon="prices" label="Price" active />
      </div>
      <div className="form-grid">
        <SelectField label="Crop" value={form.crop} onChange={set("crop")} options={meta.CROPS} placeholder="Choose crop" required />
        <SelectField label="Market" value={form.market} onChange={set("market")} options={meta.MARKETS} placeholder="Choose market" required />
        <Field label="Price per quintal (₹)" type="number" min="1" step="0.01" placeholder="₹ 0.00" value={form.price} onChange={set("price")} required />
        <Field label="Date" type="date" icon="calendar" value={form.date} onChange={set("date")} required />
      </div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div className="form-bottom">
        {editing ? <SoftButton onClick={onDone}>Cancel</SoftButton> : <span />}
        <SoftButton primary icon="plus" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Update price"}</SoftButton>
      </div>
    </form>
  );
}

function AdvisoryForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      await api.createAdvisory({ title, message });
      setTitle(""); setMessage("");
      setMsg({ kind: "success", text: "Advisory posted." });
      onDone();
    } catch (x) {
      setMsg({ kind: "error", text: errMsg(x) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="soft-card advisory-card" onSubmit={submit}>
      <span className="feature-icon amber-bg"><Icon name="leaf" /></span>
      <span className="kicker">Seasonal guidance</span>
      <h2>Post farming advisory</h2>
      <p>Share timely crop, weather, or pest guidance directly with local farmers.</p>
      <Field label="Title" placeholder="e.g. Paddy: watch for stem borer" value={title} onChange={setTitle} required />
      <TextAreaField label="Advisory message" placeholder="Write a clear advisory..." value={message} onChange={setMessage} required maxLength={1000} />
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <SoftButton primary icon="send" type="submit" disabled={busy}>{busy ? "Posting…" : "Post advisory"}</SoftButton>
    </form>
  );
}

function PriceEntries({ entries, loading, error, onEdit, onDelete }: {
  entries: PriceEntry[]; loading: boolean; error: string; onEdit?: (e: PriceEntry) => void; onDelete?: (e: PriceEntry) => void;
}) {
  return (
    <>
      {error && <Alert>{error}</Alert>}
      {loading && !entries.length && <Loading />}
      {!loading && !error && !entries.length && <Empty>No price entries yet.</Empty>}
      {entries.map((p) => (
        <div className="manage-row price-entry" key={p.id}>
          <span className="crop-avatar"><Icon name="sprout" /></span>
          <div><b>{p.crop}</b><small>{p.market}</small></div>
          <strong>{rupees(p.price)}<small>/qtl</small></strong>
          <span><small>{fmtDate(p.date)}</small></span>
          {onEdit ? <IconButton icon="edit" label="Edit" onClick={() => onEdit(p)} /> : <span />}
          {onDelete ? <IconButton icon="trash" label="Delete" onClick={() => onDelete(p)} /> : <span />}
        </div>
      ))}
    </>
  );
}

/* ---------------- Overview ---------------- */
export function OfficerOverview() {
  const stats = useAsync(() => api.officerStats(), []);
  const recent = useAsync(() => api.priceHistory({ limit: "5" }), []);
  const s = stats.data;
  const refresh = () => { void stats.reload(); void recent.reload(); };
  return (
    <>
      {stats.error && <Alert>{stats.error}</Alert>}
      <div className="stats-grid">
        <StatCard icon="prices" value={s?.pricesToday ?? "–"} label="Prices updated" note="Today" />
        <StatCard icon="leaf" value={s?.advisories ?? "–"} label="Active advisories" note={`${s?.advisoriesThisWeek ?? 0} new this week`} color="amber-bg" />
        <StatCard icon="chart" value={s?.marketsTracked ?? "–"} label="Markets tracked" note={`${s?.totalEntries ?? 0} records`} color="blue-bg" />
      </div>
      <div className="dashboard-grid officer-grid">
        <PriceForm editing={null} onDone={refresh} />
        <AdvisoryForm onDone={refresh} />
      </div>
      <section className="soft-card management-table">
        <div className="card-title-row">
          <div><span className="kicker">Latest records</span><h2>Recent price entries</h2></div>
          <Link to="/officer/history" className="soft-button"><Icon name="chart" size={19} /><span>View history</span></Link>
        </div>
        <PriceEntries entries={recent.data?.entries ?? []} loading={recent.loading} error={recent.error} />
      </section>
    </>
  );
}

/* ---------------- Crop prices page ---------------- */
export function OfficerPrices() {
  const { data, loading, error, reload } = useAsync(() => api.priceHistory({ limit: "50" }), []);
  const [editing, setEditing] = useState<PriceEntry | null>(null);
  const [err, setErr] = useState("");
  const remove = async (e: PriceEntry) => {
    if (!window.confirm(`Delete ${e.crop} at ${e.market} (${rupees(e.price)}, ${fmtDate(e.date)})?`)) return;
    try { await api.deletePrice(e.id); if (editing?.id === e.id) setEditing(null); await reload(); } catch (x) { setErr(errMsg(x)); }
  };
  return (
    <>
      <PriceForm key={editing?.id ?? "new"} editing={editing} onDone={() => { setEditing(null); void reload(); }} />
      {err && <Alert>{err}</Alert>}
      <section className="soft-card management-table">
        <div className="card-title-row"><div><span className="kicker">Last 50 entries</span><h2>Manage price entries</h2></div></div>
        <PriceEntries entries={data?.entries ?? []} loading={loading} error={error} onEdit={(e) => { setEditing(e); window.scrollTo({ top: 0, behavior: "smooth" }); }} onDelete={remove} />
      </section>
    </>
  );
}

/* ---------------- Advisories ---------------- */
export function OfficerAdvisories() {
  const { data, loading, error, reload } = useAsync(() => api.advisories(), []);
  const [err, setErr] = useState("");
  const remove = async (id: string) => {
    if (!window.confirm("Delete this advisory?")) return;
    try { await api.deleteAdvisory(id); await reload(); } catch (x) { setErr(errMsg(x)); }
  };
  const list = data?.advisories ?? [];
  return (
    <>
      <AdvisoryForm onDone={() => void reload()} />
      <section className="soft-card management-table">
        <div className="card-title-row"><div><span className="kicker">{list.length} posted</span><h2>Published advisories</h2></div></div>
        {error && <Alert>{error}</Alert>}
        {err && <Alert>{err}</Alert>}
        {loading && !data && <Loading />}
        {!loading && !list.length && <Empty>No advisories yet.</Empty>}
        <div className="advisory-list">
          {list.map((a) => (
            <div className="advisory-item" key={a.id}>
              <div className="row-actions" style={{ justifyContent: "space-between" }}>
                <b>{a.title}</b>
                <IconButton icon="trash" label="Delete" onClick={() => remove(a.id)} />
              </div>
              <p>{a.message}</p>
              <small>{a.officerName} · {timeAgo(a.createdAt)}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ---------------- History ---------------- */
export function OfficerHistory() {
  const meta = useMeta();
  const [crop, setCrop] = useState("");
  const [market, setMarket] = useState("");
  const { data, loading, error } = useAsync(() => api.priceHistory({ crop, market, limit: "200" }), [crop, market]);
  const entries = data?.entries ?? [];
  const series = priceSeries(crop && market ? entries : []);
  return (
    <>
      <div className="soft-card selector-card">
        <SelectField label="Crop" value={crop} onChange={setCrop} options={meta.CROPS} placeholder="All crops" />
        <SelectField label="Market" value={market} onChange={setMarket} options={meta.MARKETS} placeholder="All markets" />
        <SoftButton onClick={() => { setCrop(""); setMarket(""); }}>Clear filters</SoftButton>
      </div>
      {crop && market && (
        <section className="soft-card chart-card">
          <div className="card-title-row"><div><span className="kicker">{crop} · {market}</span><h2>Recent trend</h2></div></div>
          <div className="chart-area"><PriceChart values={series.values} labels={series.labels} /></div>
        </section>
      )}
      <section className="soft-card management-table">
        <div className="card-title-row"><div><span className="kicker">{entries.length} records</span><h2>Historical price records</h2></div></div>
        <PriceEntries entries={entries} loading={loading} error={error} />
      </section>
    </>
  );
}
