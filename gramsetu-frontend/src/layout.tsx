import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth, homeFor } from "./auth";
import { Icon, IconButton, Logo, SoftButton, type IconName } from "./ui";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // NOTE: braces matter. window.scrollTo() returns a Promise in current Chrome, and an
    // effect must not return anything but a cleanup function (that crash caused the blank page).
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const publicLinks: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Home", end: true },
  { to: "/schemes", label: "Schemes" },
  { to: "/prices", label: "Crop Prices" },
  { to: "/announcements", label: "Announcements" },
];

function Brand({ to = "/", className = "brand" }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={className} aria-label="GramSetu home">
      <span className="brand-mark">
        <Logo size={43} />
      </span>
      <span>
        Gram<span>Setu</span>
      </span>
    </Link>
  );
}
export { Brand };

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "villager" || !user ? [...publicLinks, { to: "/queries", label: "Queries" }] : publicLinks;
  const signOut = () => {
    logout();
    setOpen(false);
    navigate("/");
  };
  return (
    <header className="navbar">
      <Brand />
      <nav className={open ? "open" : ""}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? "current" : "")}>
            {l.label}
          </NavLink>
        ))}
        {user ? (
          <button className="mobile-only" onClick={signOut}>Logout</button>
        ) : (
          <Link className="mobile-only" to="/login" onClick={() => setOpen(false)}>Login</Link>
        )}
      </nav>
      <div className="nav-actions">
        <button className="language" disabled title="Regional languages coming soon">
          <span>English</span>
          <i />
          தமிழ்
        </button>
        {user ? (
          <>
            {user.role !== "villager" && (
              <SoftButton onClick={() => navigate(homeFor(user.role))} icon="dashboard">Dashboard</SoftButton>
            )}
            <SoftButton onClick={signOut} icon="user">
              {user.name.split(" ")[0]} · Logout
            </SoftButton>
          </>
        ) : (
          <SoftButton onClick={() => navigate("/login")} icon="user">Login</SoftButton>
        )}
        <IconButton icon={open ? "close" : "menu"} label="Toggle menu" onClick={() => setOpen(!open)} />
      </div>
    </header>
  );
}

export function VillageIllustration() {
  return (
    <div
      className="village-illustration"
      aria-label="Village, fields, and connected government services illustration"
    >
      <div className="sun" />
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <svg viewBox="0 0 620 390" role="img">
        <path
          className="hill-back"
          d="M0 245C90 156 158 188 235 235c77-103 153-95 233-6 54-43 103-44 152-3v164H0Z"
        />
        <path className="field" d="M0 282c129-42 251-29 365 37 91-55 176-51 255-8v79H0Z" />
        <path
          className="field-line"
          d="M28 390c69-57 126-85 223-98M159 390c53-47 111-66 206-71M481 390c-22-31-47-52-82-67"
        />
        <g className="house">
          <path d="m252 246 59-47 61 47v75H252Z" />
          <path className="roof" d="m239 251 72-59 75 59" />
          <path className="door" d="M296 276h31v45h-31z" />
          <path className="window" d="M339 265h18v19h-18z" />
        </g>
        <g className="tree">
          <path d="M449 251v75" />
          <circle cx="450" cy="233" r="34" />
          <circle cx="425" cy="247" r="25" />
          <circle cx="475" cy="249" r="27" />
        </g>
        <g className="tower">
          <path d="M104 214v107M76 250h57M86 283h36M104 214l-35 107M104 214l37 107" />
          <circle cx="104" cy="206" r="7" />
          <path className="signal" d="M83 200a30 30 0 0 1 42 0M73 189a44 44 0 0 1 62 0" />
        </g>
      </svg>
      <div className="live-pill">
        <span /> Live village updates
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="content footer-grid">
        <div>
          <div className="brand">
            <span className="brand-mark">
              <Logo size={43} />
            </span>
            <span>
              Gram<span>Setu</span>
            </span>
          </div>
          <p>Making government services accessible to every village, every family.</p>
        </div>
        <div>
          <b>Quick links</b>
          <Link to="/schemes">Government Schemes</Link>
          <Link to="/prices">Crop Prices</Link>
          <Link to="/announcements">Announcements</Link>
        </div>
        <div>
          <b>Need help?</b>
          <p>Village support helpline</p>
          <a href="tel:1800123400">1800 123 400</a>
          <small>Mon–Sat, 8 AM–6 PM</small>
        </div>
      </div>
      <div className="content copyright">
        <span>© {new Date().getFullYear()} GramSetu. Built for stronger villages.</span>
        <span>Privacy · Accessibility · Help</span>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div>
      <ScrollToTop />
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}

const adminNav: [string, string, IconName, boolean?][] = [
  ["/admin", "Dashboard", "dashboard", true],
  ["/admin/schemes", "Schemes", "shield"],
  ["/admin/announcements", "Announcements", "bell"],
  ["/admin/queries", "Queries", "message"],
];
const officerNav: [string, string, IconName, boolean?][] = [
  ["/officer", "Dashboard", "dashboard", true],
  ["/officer/prices", "Crop Prices", "prices"],
  ["/officer/advisories", "Advisories", "leaf"],
  ["/officer/history", "History", "chart"],
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const admin = user.role === "admin";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const first = user.name.replace(/\s*\(.*\)\s*$/, "");
  return (
    <div className="dashboard-shell">
      <ScrollToTop />
      <aside className="dashboard-sidebar">
        <Brand />
        <div className="role-badge">
          <span>
            <Icon name={admin ? "dashboard" : "sprout"} />
          </span>
          <div>
            <small>Signed in as</small>
            <b>{admin ? "Panchayat Admin" : "Agriculture Officer"}</b>
          </div>
        </div>
        <nav>
          {(admin ? adminNav : officerNav).map(([to, label, icon, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>
              <span>
                <Icon name={icon} />
              </span>
              <b>{label}</b>
            </NavLink>
          ))}
        </nav>
        <Link className="back-home" to="/">
          <Icon name="arrow" size={18} /> Back to website
        </Link>
      </aside>
      <div className="dashboard-main">
        <header>
          <div>
            <small>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</small>
            <h1>
              {greeting}, {first}
            </h1>
          </div>
          <div>
            <SoftButton
              icon="close"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Logout
            </SoftButton>
            <span className="avatar">{first.charAt(0).toUpperCase()}</span>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return <main className="content inner-page">{children}</main>;
}
