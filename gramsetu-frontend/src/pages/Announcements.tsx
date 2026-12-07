import { useState } from "react";
import { api } from "../api";
import { useAsync } from "../hooks";
import { Alert, Empty, Icon, Loading, PageHeader, SoftButton, announcementIcon, fmtDate } from "../ui";

export default function Announcements() {
  const { data, loading, error } = useAsync(() => api.announcements(), []);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const items = data?.announcements ?? [];
  return (
    <main className="content inner-page">
      <PageHeader kicker="Stay informed" title="Village announcements" text="Important updates from your panchayat, all in one place." />
      {error && <Alert>{error}</Alert>}
      <div className="announcement-layout">
        <div className="timeline">
          {loading && !data && <Loading />}
          {!loading && !error && !items.length && <Empty>No announcements yet.</Empty>}
          {items.map((item, i) => (
            <article className="soft-card timeline-card" key={item.id}>
              <span className={`timeline-icon type-${i % 4}`}><Icon name={announcementIcon(item.type)} /></span>
              <div>
                <div className="timeline-meta">
                  <span className="tag">{item.type}</span>
                  <time>{fmtDate(item.createdAt)}</time>
                </div>
                <h3>{item.title}</h3>
                <p>{open[item.id] || item.text.length <= 140 ? item.text : `${item.text.slice(0, 140)}…`}</p>
                {item.text.length > 140 && (
                  <button onClick={() => setOpen({ ...open, [item.id]: !open[item.id] })}>
                    {open[item.id] ? "Show less" : "Read full update"} <Icon name="arrow" size={16} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        <aside className="soft-card alert-aside">
          <span className="feature-icon"><Icon name="bell" /></span>
          <h3>Get local alerts</h3>
          <p>Enable notifications to hear about urgent village updates as soon as they are posted.</p>
          <SoftButton primary disabled>SMS alerts coming soon</SoftButton>
          <small><Icon name="check" size={15} /> Only important updates</small>
        </aside>
      </div>
    </main>
  );
}
