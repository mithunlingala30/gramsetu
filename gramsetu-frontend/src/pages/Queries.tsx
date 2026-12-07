import { useState } from "react";
import { api } from "../api";
import { errMsg, useAsync } from "../hooks";
import { Alert, Empty, Icon, Loading, PageHeader, SoftButton, timeAgo } from "../ui";

export default function Queries() {
  const mine = useAsync(() => api.myQueries(), []);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const list = mine.data?.queries ?? [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(""); setSent(false);
    try {
      await api.askQuery(text);
      setText(""); setSent(true);
      await mine.reload();
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="content inner-page">
      <PageHeader kicker="Ask your panchayat" title="Questions & support" text="Send your question directly to village officials and track their reply." />
      <div className="query-layout">
        <form className="soft-card query-form" onSubmit={submit}>
          <span className="feature-icon"><Icon name="message" /></span>
          <h2>How can we help?</h2>
          <p>Write your question in any language. We usually reply within 2 working days.</p>
          <label className="field-label">
            <span>Your question</span>
            <textarea
              value={text} required minLength={5} maxLength={500}
              onChange={(e) => setText(e.target.value)}
              placeholder="For example: How do I apply for the irrigation subsidy?"
            />
          </label>
          <div className="form-bottom">
            <span>{text.length} / 500</span>
            <SoftButton primary icon="send" type="submit" disabled={busy || text.trim().length < 5}>
              {busy ? "Sending…" : "Send question"}
            </SoftButton>
          </div>
          {err && <Alert>{err}</Alert>}
          {sent && <div className="success-message"><Icon name="check" /> Your question was sent successfully.</div>}
        </form>
        <div>
          <div className="card-title-row">
            <h2>Your previous questions</h2>
            <span>{list.length} total</span>
          </div>
          {mine.loading && !mine.data && <Loading />}
          {mine.error && <Alert>{mine.error}</Alert>}
          {!mine.loading && !mine.error && !list.length && <Empty>You have not asked anything yet.</Empty>}
          {list.map((q) => (
            <article className="soft-card query-card" key={q.id}>
              <div>
                <span className={`status ${q.status}`}>{q.status === "answered" ? "Answered" : "Pending"}</span>
                <time>Asked {timeAgo(q.createdAt)}</time>
              </div>
              <h3>{q.question}</h3>
              {q.reply ? (
                <div className="reply">
                  <b><Icon name="message" size={17} /> Panchayat reply</b>
                  <p>{q.reply}</p>
                </div>
              ) : (
                <p>Your panchayat team has received this question and will respond soon.</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
