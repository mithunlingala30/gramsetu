import { useState } from "react";
import { Link } from "react-router-dom";
import { api, type Scheme } from "../api";
import { errMsg, useAsync, useMeta } from "../hooks";
import {
  Alert, Empty, Field, Icon, IconButton, Loading, SelectField, SoftButton, StatCard, TextAreaField,
  announcementIcon, fmtDate, schemeIcon, timeAgo,
} from "../ui";

/* ---------------- Overview ---------------- */
export function AdminOverview() {
  const stats = useAsync(() => api.adminStats(), []);
  const queries = useAsync(() => api.allQueries("pending"), []);
  const schemes = useAsync(() => api.schemes(), []);
  const s = stats.data;
  const pending = queries.data?.queries ?? [];
  return (
    <>
      {stats.error && <Alert>{stats.error}</Alert>}
      <div className="stats-grid">
        <StatCard icon="shield" value={s?.schemes ?? "–"} label="Active schemes" note="Published" />
        <StatCard icon="bell" value={s?.announcements ?? "–"} label="Announcements" note={`${s?.announcementsThisWeek ?? 0} this week`} color="amber-bg" />
        <StatCard icon="message" value={s?.pendingQueries ?? "–"} label="Pending queries" note={s?.pendingQueries ? "Needs attention" : "All answered"} color="blue-bg" />
      </div>
      <div className="dashboard-grid">
        <section className="soft-card compact-list">
          <div className="card-title-row">
            <div><span className="kicker">Needs response</span><h2>Recent queries</h2></div>
            <span className="status pending">{pending.length} pending</span>
          </div>
          {!queries.loading && !pending.length && <Empty>No pending queries 🎉</Empty>}
          {pending.slice(0, 4).map((q) => (
            <div className="compact-row" key={q.id}>
              <span className="avatar small">{q.userName.charAt(0).toUpperCase()}</span>
              <div><b>{q.question.length > 48 ? `${q.question.slice(0, 48)}…` : q.question}</b><small>{q.userName} · {timeAgo(q.createdAt)}</small></div>
              <Link to="/admin/queries" aria-label="Reply" className="icon-button"><Icon name="chevron" /></Link>
            </div>
          ))}
          <Link to="/admin/queries" className="soft-button wide"><span>View & reply to all queries</span></Link>
        </section>
        <section className="soft-card admin-form">
          <div className="card-title-row">
            <div><span className="kicker">Content manager</span><h2>Quick actions</h2></div>
          </div>
          <div className="stack">
            <Link to="/admin/schemes" className="soft-button primary"><Icon name="plus" size={19} /><span>Add or edit schemes</span></Link>
            <Link to="/admin/announcements" className="soft-button"><Icon name="bell" size={19} /><span>Publish an announcement</span></Link>
            <Link to="/admin/queries" className="soft-button"><Icon name="message" size={19} /><span>Answer villager queries</span></Link>
          </div>
        </section>
      </div>
      <section className="soft-card management-table">
        <div className="card-title-row">
          <div><span className="kicker">Recently updated</span><h2>Manage schemes</h2></div>
          <Link to="/admin/schemes" className="soft-button"><Icon name="plus" size={19} /><span>Add scheme</span></Link>
        </div>
        {schemes.loading && !schemes.data && <Loading />}
        {(schemes.data?.schemes ?? []).slice(0, 3).map((x) => (
          <div className="manage-row simple" key={x.id}>
            <span className="feature-icon"><Icon name={schemeIcon(x.category)} /></span>
            <div><b>{x.title}</b><small>{x.category} · Updated {timeAgo(x.updatedAt)}</small></div>
            <span className="status answered">Published</span>
            <Link to="/admin/schemes" className="icon-button" aria-label="Edit"><Icon name="edit" /></Link>
          </div>
        ))}
      </section>
    </>
  );
}

/* ---------------- Schemes CRUD ---------------- */
const emptyScheme = { title: "", category: "", description: "", eligibility: "" };

export function AdminSchemes() {
  const meta = useMeta();
  const { data, loading, error, reload } = useAsync(() => api.schemes(), []);
  const [editing, setEditing] = useState<Scheme | null>(null);
  const [form, setForm] = useState(emptyScheme);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const set = (k: keyof typeof emptyScheme) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const reset = () => { setEditing(null); setForm(emptyScheme); };
  const startEdit = (s: Scheme) => {
    setEditing(s);
    setForm({ title: s.title, category: s.category, description: s.description, eligibility: s.eligibility });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (editing) await api.updateScheme(editing.id, form); else await api.createScheme(form);
      setMsg({ kind: "success", text: editing ? "Scheme updated." : "Scheme published." });
      reset();
      await reload();
    } catch (x) {
      setMsg({ kind: "error", text: errMsg(x) });
    } finally {
      setBusy(false);
    }
  };
  const remove = async (s: Scheme) => {
    if (!window.confirm(`Delete “${s.title}”? This cannot be undone.`)) return;
    try {
      await api.deleteScheme(s.id);
      if (editing?.id === s.id) reset();
      setMsg({ kind: "success", text: "Scheme deleted." });
      await reload();
    } catch (x) {
      setMsg({ kind: "error", text: errMsg(x) });
    }
  };

  return (
    <>
      <form className="soft-card admin-form" onSubmit={submit}>
        <div className="card-title-row">
          <div><span className="kicker">Content manager</span><h2>{editing ? "Edit scheme" : "Add a new scheme"}</h2></div>
          <IconButton icon={editing ? "close" : "plus"} label={editing ? "Cancel editing" : "Add"} active onClick={reset} />
        </div>
        <div className="form-grid">
          <Field label="Scheme title" placeholder="Enter scheme name" value={form.title} onChange={set("title")} required />
          <SelectField label="Category" value={form.category} onChange={set("category")} options={meta.SCHEME_CATEGORIES} placeholder="Choose category" required />
        </div>
        <Field label="Who can apply" placeholder="e.g. Small & marginal farmers" value={form.eligibility} onChange={set("eligibility")} required />
        <TextAreaField label="Short description" placeholder="Explain the benefit in simple words..." value={form.description} onChange={set("description")} required maxLength={800} />
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
        <div className="form-bottom">
          {editing ? <SoftButton onClick={reset}>Cancel</SoftButton> : <span />}
          <SoftButton primary icon="plus" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Publish scheme"}</SoftButton>
        </div>
      </form>
      <section className="soft-card management-table">
        <div className="card-title-row"><div><span className="kicker">{data?.schemes.length ?? 0} published</span><h2>Manage schemes</h2></div></div>
        {error && <Alert>{error}</Alert>}
        {loading && !data && <Loading />}
        {!loading && !data?.schemes.length && <Empty>No schemes yet. Add the first one above.</Empty>}
        {(data?.schemes ?? []).map((s) => (
          <div className="manage-row" key={s.id}>
            <span className="feature-icon"><Icon name={schemeIcon(s.category)} /></span>
            <div><b>{s.title}</b><small>{s.category} · Updated {timeAgo(s.updatedAt)}</small></div>
            <span className="status answered">Published</span>
            <IconButton icon="edit" label="Edit" onClick={() => startEdit(s)} />
            <IconButton icon="trash" label="Delete" onClick={() => remove(s)} />
          </div>
        ))}
      </section>
    </>
  );
}

/* ---------------- Announcements ---------------- */
export function AdminAnnouncements() {
  const meta = useMeta();
  const { data, loading, error, reload } = useAsync(() => api.announcements(), []);
  const [form, setForm] = useState({ title: "", type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      await api.createAnnouncement(form);
      setForm({ title: "", type: "", text: "" });
      setMsg({ kind: "success", text: "Announcement published." });
      await reload();
    } catch (x) {
      setMsg({ kind: "error", text: errMsg(x) });
    } finally {
      setBusy(false);
    }
  };
  const remove = async (id: string, title: string) => {
    if (!window.confirm(`Delete “${title}”?`)) return;
    try { await api.deleteAnnouncement(id); await reload(); } catch (x) { setMsg({ kind: "error", text: errMsg(x) }); }
  };

  return (
    <>
      <form className="soft-card admin-form" onSubmit={submit}>
        <div className="card-title-row"><div><span className="kicker">Village updates</span><h2>Publish an announcement</h2></div></div>
        <div className="form-grid">
          <Field label="Title" placeholder="e.g. Water supply maintenance" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
          <SelectField label="Type" value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={meta.ANNOUNCEMENT_TYPES} placeholder="Choose type" required />
        </div>
        <TextAreaField label="Details" placeholder="What do villagers need to know?" value={form.text} onChange={(v) => setForm({ ...form, text: v })} required maxLength={1000} />
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
        <div className="form-bottom"><span /><SoftButton primary icon="send" type="submit" disabled={busy}>{busy ? "Publishing…" : "Publish"}</SoftButton></div>
      </form>
      <section className="soft-card management-table">
        <div className="card-title-row"><div><span className="kicker">{data?.announcements.length ?? 0} published</span><h2>Announcements</h2></div></div>
        {error && <Alert>{error}</Alert>}
        {loading && !data && <Loading />}
        {!loading && !data?.announcements.length && <Empty>No announcements yet.</Empty>}
        {(data?.announcements ?? []).map((a) => (
          <div className="manage-row simple" key={a.id}>
            <span className="feature-icon"><Icon name={announcementIcon(a.type)} /></span>
            <div><b>{a.title}</b><small>{a.type} · {fmtDate(a.createdAt)}</small></div>
            <span className="status answered">Live</span>
            <IconButton icon="trash" label="Delete" onClick={() => remove(a.id, a.title)} />
          </div>
        ))}
      </section>
    </>
  );
}

/* ---------------- Queries inbox ---------------- */
export function AdminQueries() {
  const [filter, setFilter] = useState<"all" | "pending" | "answered">("pending");
  const { data, loading, error, reload } = useAsync(() => api.allQueries(filter === "all" ? undefined : filter), [filter]);
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list = data?.queries ?? [];

  const send = async (id: string) => {
    setBusy(true); setErr("");
    try {
      await api.replyQuery(id, text);
      setReplyFor(null); setText("");
      await reload();
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="stack">
      <div className="chips">
        {(["pending", "answered", "all"] as const).map((f) => (
          <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
        ))}
      </div>
      {error && <Alert>{error}</Alert>}
      {loading && !data && <Loading />}
      {!loading && !error && !list.length && <Empty>Nothing here.</Empty>}
      {list.map((q) => (
        <article className="soft-card query-card" key={q.id}>
          <div className="query-meta">
            <span className={`status ${q.status}`}>{q.status === "answered" ? "Answered" : "Pending"}</span>
            <time>{q.userName}{q.village ? ` · ${q.village}` : ""} · {timeAgo(q.createdAt)}</time>
          </div>
          <h3>{q.question}</h3>
          {q.reply && (
            <div className="reply">
              <b><Icon name="message" size={17} /> Reply by {q.repliedBy}</b>
              <p>{q.reply}</p>
            </div>
          )}
          {replyFor === q.id ? (
            <div className="reply-form">
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your reply…" maxLength={1000} autoFocus />
              {err && <Alert>{err}</Alert>}
              <div className="row-actions">
                <SoftButton primary icon="send" disabled={busy || text.trim().length < 2} onClick={() => send(q.id)}>{busy ? "Sending…" : "Send reply"}</SoftButton>
                <SoftButton onClick={() => { setReplyFor(null); setErr(""); }}>Cancel</SoftButton>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 14 }}>
              <SoftButton icon="message" onClick={() => { setReplyFor(q.id); setText(q.reply ?? ""); setErr(""); }}>{q.reply ? "Edit reply" : "Reply"}</SoftButton>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
