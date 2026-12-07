import { Link, useNavigate } from "react-router-dom";
import { useAsync } from "../hooks";
import { api } from "../api";
import { VillageIllustration } from "../layout";
import { Icon, SoftButton, announcementIcon, timeAgo, rupees, type IconName } from "../ui";

export default function Home() {
  const navigate = useNavigate();
  const ann = useAsync(() => api.announcements(), []);
  const prices = useAsync(() => api.prices(), []);
  const features: { icon: IconName; title: string; text: string; to: string }[] = [
    { icon: "shield", title: "Government Schemes", text: "Find benefits you qualify for, explained in simple language.", to: "/schemes" },
    { icon: "prices", title: "Daily Crop Prices", text: "See live mandi prices and make better selling decisions.", to: "/prices" },
    { icon: "bell", title: "Local Announcements", text: "Never miss a water, power, meeting, or village update.", to: "/announcements" },
  ];
  const latest = ann.data?.announcements.slice(0, 2) ?? [];
  const topPrices = prices.data?.prices.slice(0, 3) ?? [];
  return (
    <main>
      <section className="hero content">
        <div className="hero-copy">
          <div className="eyebrow">
            <span><Icon name="leaf" size={15} /></span> Your village. Your services.
          </div>
          <h1>Bridging Villages and <em>Government Services</em></h1>
          <p>One simple place to discover schemes, check today’s crop prices, and stay connected with your panchayat.</p>
          <div className="button-row">
            <SoftButton primary icon="search" onClick={() => navigate("/schemes")}>Explore Schemes</SoftButton>
            <SoftButton icon="chart" onClick={() => navigate("/prices")}>Check Crop Prices</SoftButton>
          </div>
          <div className="trust-row">
            <span><Icon name="check" size={15} /> Verified information</span>
            <span><Icon name="check" size={15} /> Updated daily</span>
          </div>
        </div>
        <VillageIllustration />
      </section>

      <section className="content section">
        <div className="section-heading">
          <div>
            <span className="kicker">Everything in one place</span>
            <h2>How can we help today?</h2>
          </div>
          <p>Clear information and essential services, designed to be easy for everyone.</p>
        </div>
        <div className="feature-grid">
          {features.map((item, index) => (
            <Link className="soft-card feature-card" key={item.title} to={item.to}>
              <span className={`feature-icon color-${index}`}><Icon name={item.icon} size={28} /></span>
              <span className="feature-number">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className="text-link">View details <Icon name="arrow" size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="content section updates-grid">
        <div className="soft-card announcement-preview">
          <div className="card-title-row">
            <div>
              <span className="kicker">From your panchayat</span>
              <h2>Latest announcements</h2>
            </div>
            <SoftButton onClick={() => navigate("/announcements")}>View all</SoftButton>
          </div>
          {latest.map((a, i) => (
            <div className="announcement-item" key={a.id}>
              <span className={`small-icon ${i % 2 ? "amber" : "blue"}`}><Icon name={announcementIcon(a.type)} /></span>
              <div>
                <b>{a.title}</b>
                <p>{a.text.length > 90 ? `${a.text.slice(0, 90)}…` : a.text}</p>
              </div>
              <time>{timeAgo(a.createdAt)}</time>
            </div>
          ))}
          {!ann.loading && !latest.length && <div className="empty-note">{ann.error || "No announcements yet."}</div>}
        </div>
        <div className="soft-card price-preview">
          <div className="card-title-row">
            <div>
              <span className="kicker">Market rates</span>
              <h2>Today’s prices</h2>
            </div>
            <span className="live-status"><i /> Live</span>
          </div>
          {topPrices.map((p) => (
            <div className="price-row" key={p.id}>
              <span className="crop-avatar"><Icon name="sprout" size={18} /></span>
              <b>{p.crop}</b>
              <strong>{rupees(p.price)}<small>/qtl</small></strong>
              {p.change !== null ? (
                <span className={p.change >= 0 ? "up" : "down"}>{p.change >= 0 ? "+" : ""}{p.change}%</span>
              ) : (
                <span>—</span>
              )}
            </div>
          ))}
          {!prices.loading && !topPrices.length && <div className="empty-note">{prices.error || "No prices yet."}</div>}
          <Link className="full-link" to="/prices">View all market prices <Icon name="arrow" size={18} /></Link>
        </div>
      </section>
    </main>
  );
}
