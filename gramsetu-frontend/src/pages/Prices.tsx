import { useState } from "react";
import { api, type PriceRow } from "../api";
import { useAsync, useMeta } from "../hooks";
import { Alert, Empty, Icon, IconButton, Loading, PageHeader, SelectField, SoftButton, rupees, timeAgo, fmtDate } from "../ui";

export function PriceChart({ values, labels }: { values: number[]; labels: string[] }) {
  if (values.length < 2) return <div className="chart-empty">Not enough history yet to draw a chart.</div>;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i * 500) / (values.length - 1), 175 - ((v - min) / span) * 135] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const last = pts[pts.length - 1];
  return (
    <>
      <svg viewBox="0 0 500 210" preserveAspectRatio="none" role="img" aria-label="Price history chart">
        <defs>
          <linearGradient id="chartfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2E7D32" stopOpacity=".3" />
            <stop offset="1" stopColor="#2E7D32" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-line" d="M0 40h500M0 95h500M0 150h500" />
        <path className="area" d={`${line}L500 210L0 210Z`} />
        <path className="line" d={line} />
        <circle cx={last[0] - 6} cy={last[1]} r="6" />
      </svg>
      <div className="chart-labels">
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </>
  );
}

export function priceSeries(entries: { price: number; date: string }[]) {
  // entries arrive newest-first; chart wants oldest -> newest, last 7 points
  const asc = [...entries].reverse().slice(-7);
  return {
    values: asc.map((e) => e.price),
    labels: asc.map((e, i) => (i === asc.length - 1 ? "Latest" : new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }))),
  };
}

export default function Prices() {
  const meta = useMeta();
  const [crop, setCrop] = useState("");
  const [market, setMarket] = useState("");
  const [focusId, setFocusId] = useState<string | null>(null);
  const { data, loading, error } = useAsync(() => api.prices({ crop, market }), [crop, market]);
  const advisories = useAsync(() => api.advisories(), []);
  const rows = data?.prices ?? [];
  const focus: PriceRow | undefined = rows.find((r) => r.id === focusId) ?? rows[0];
  const history = useAsync(
    () => (focus ? api.priceHistory({ crop: focus.crop, market: focus.market, limit: "7" }) : Promise.resolve({ entries: [] })),
    [focus?.crop, focus?.market],
  );
  const series = priceSeries(history.data?.entries ?? []);
  const first = series.values[0], lastV = series.values[series.values.length - 1];
  const diff = series.values.length > 1 ? lastV - first : 0;

  return (
    <main className="content inner-page">
      <PageHeader kicker="Live mandi updates" title="Today’s crop prices" text="Compare current market rates and choose the right place and time to sell." />
      <div className="soft-card selector-card">
        <SelectField label="Choose crop" value={crop} onChange={setCrop} options={meta.CROPS} placeholder="All crops" />
        <SelectField label="Choose market" value={market} onChange={setMarket} options={meta.MARKETS} placeholder="All nearby markets" />
        <SoftButton icon="search" onClick={() => { setCrop(""); setMarket(""); }}>Clear filters</SoftButton>
      </div>
      {error && <Alert>{error}</Alert>}
      <div className="prices-layout">
        <div className="soft-card table-card">
          <div className="card-title-row">
            <div>
              <span className="kicker">{data?.updatedAt ? `Updated ${timeAgo(data.updatedAt)}` : "Market data"}</span>
              <h2>Market prices</h2>
            </div>
            <span className="live-status"><i /> Live</span>
          </div>
          {loading && !data && <Loading />}
          {!loading && !error && !rows.length && <Empty>No prices found for this selection.</Empty>}
          {!!rows.length && (
            <div className="data-table">
              <div className="table-head">
                <span>Crop</span><span>Market</span><span>Today’s price</span><span>Change</span>
              </div>
              {rows.map((r) => (
                <div className="table-row" key={r.id} onClick={() => setFocusId(r.id)} style={{ cursor: "pointer" }} title="Show price history">
                  <span><i className="crop-avatar"><Icon name="sprout" size={17} /></i><b>{r.crop}</b></span>
                  <span>{r.market}</span>
                  <strong>{rupees(r.price)}<small>/qtl</small></strong>
                  {r.change === null ? <span>—</span> : (
                    <span className={r.change >= 0 ? "up" : "down"}>{r.change >= 0 ? "↗ +" : "↘ "}{r.change}%</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="soft-card chart-card">
          <div className="card-title-row">
            <div>
              <span className="kicker">{focus ? `${focus.crop} · ${focus.market}` : "Select a crop"}</span>
              <h2>Price history</h2>
            </div>
            <IconButton icon="chart" label="Chart" active />
          </div>
          <div className="chart-area">
            {focus && (
              <div className="chart-value">
                <b>{rupees(focus.price)}</b>
                {focus.change !== null && <span className={focus.change >= 0 ? "up" : "down"}>{focus.change >= 0 ? "+" : ""}{focus.change}%</span>}
              </div>
            )}
            <PriceChart values={series.values} labels={series.labels} />
          </div>
          {series.values.length > 1 && (
            <div className="chart-note">
              <Icon name="chart" size={20} />
              <p>
                <b>{diff >= 0 ? "Prices are rising" : "Prices are falling"}</b>
                <span>{rupees(Math.abs(diff))} {diff >= 0 ? "higher" : "lower"} than {fmtDate(history.data!.entries[history.data!.entries.length - 1].date)}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="section-heading" style={{ marginTop: 48 }}>
        <div>
          <span className="kicker">From the Agriculture Officer</span>
          <h2>Farming advisories</h2>
        </div>
      </div>
      {!advisories.loading && !advisories.data?.advisories.length && <Empty>No advisories posted yet.</Empty>}
      <div className="scheme-grid">
        {(advisories.data?.advisories ?? []).slice(0, 6).map((a) => (
          <article className="soft-card scheme-card" key={a.id}>
            <div className="scheme-top">
              <span className="feature-icon amber-bg"><Icon name="leaf" size={25} /></span>
              <span className="tag">{timeAgo(a.createdAt)}</span>
            </div>
            <h3>{a.title}</h3>
            <p>{a.message}</p>
            <small style={{ color: "var(--muted)" }}>— {a.officerName}</small>
          </article>
        ))}
      </div>
    </main>
  );
}
