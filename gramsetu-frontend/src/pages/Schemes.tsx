import { useEffect, useState } from "react";
import { api, type Scheme } from "../api";
import { useAsync, useMeta } from "../hooks";
import { Empty, Icon, IconButton, Loading, PageHeader, SoftButton, schemeIcon, Alert } from "../ui";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Schemes() {
  const meta = useMeta();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<Scheme | null>(null);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data, loading, error } = useAsync(() => api.schemes({ category, q: debounced }), [category, debounced]);
  const shown = data?.schemes ?? [];

  const close = () => { setSelected(null); setApplied(false); };

  return (
    <main className="content inner-page">
      <PageHeader kicker="Government support" title="Schemes for you" text="Discover benefits and support programs available to you and your family." />
      <div className="filter-bar">
        <label className="search-box">
          <Icon name="search" />
          <input placeholder="Search schemes by name or benefit..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div className="chips">
          {["All", ...meta.SCHEME_CATEGORIES].map((c) => (
            <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>
      {error && <Alert>{error}</Alert>}
      <div className="result-heading">
        <b>{shown.length} scheme{shown.length === 1 ? "" : "s"} found</b>
        <span>Updated today</span>
      </div>
      {loading && !data && <Loading />}
      {!loading && !error && !shown.length && <Empty>No schemes match your search.</Empty>}
      <div className="scheme-grid">
        {shown.map((scheme) => (
          <article className="soft-card scheme-card" key={scheme.id}>
            <div className="scheme-top">
              <span className="feature-icon"><Icon name={schemeIcon(scheme.category)} size={25} /></span>
              <span className="tag">{scheme.category}</span>
            </div>
            <h3>{scheme.title}</h3>
            <p>{scheme.description}</p>
            <div className="eligibility">
              <span>Who can apply</span>
              <b><Icon name="check" size={16} /> {scheme.eligibility}</b>
            </div>
            <SoftButton onClick={() => setSelected(scheme)}>Learn more <Icon name="arrow" size={17} /></SoftButton>
          </article>
        ))}
      </div>
      {selected && (
        <div className="modal-backdrop" onClick={close}>
          <div className="soft-card details-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <IconButton icon="close" label="Close" onClick={close} />
            <span className="feature-icon"><Icon name={schemeIcon(selected.category)} size={26} /></span>
            <span className="tag">{selected.category}</span>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <h3>How to apply</h3>
            {["Check your eligibility and gather documents", "Visit your nearest service centre", "Submit the form and track your application"].map((step, i) => (
              <div className="step" key={step}><span>{i + 1}</span><b>{step}</b></div>
            ))}
            {applied ? (
              <Alert kind="success">Please carry your ID and land/income documents to the panchayat office. Ask a question from the Queries page if you need help.</Alert>
            ) : (
              <SoftButton primary onClick={() => (user?.role === "villager" ? setApplied(true) : navigate(user ? "/" : "/login", { state: { from: "/schemes" } }))}>
                Start application
              </SoftButton>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
