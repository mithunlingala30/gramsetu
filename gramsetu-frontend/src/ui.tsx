import { type ReactNode } from "react";

export type IconName =
  | "arrow"
  | "bell"
  | "calendar"
  | "chart"
  | "check"
  | "chevron"
  | "close"
  | "dashboard"
  | "edit"
  | "electricity"
  | "eye"
  | "leaf"
  | "menu"
  | "message"
  | "plus"
  | "prices"
  | "search"
  | "send"
  | "shield"
  | "sprout"
  | "trash"
  | "user"
  | "water";

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<IconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h16" />
        <path d="m7 15 4-5 3 3 5-7" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    chevron: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
    close: (
      <>
        <path d="M6 6l12 12M18 6 6 18" />
      </>
    ),
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    electricity: (
      <>
        <path d="m13 2-9 12h7l-1 8 9-12h-7Z" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 4c-8 0-14 4-14 10a6 6 0 0 0 6 6c6 0 8-8 8-16Z" />
        <path d="M4 21c2-7 7-10 13-13" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    message: (
      <>
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
        <path d="M8 9h8M8 13h5" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    prices: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M15 8.5c-.6-.7-1.5-1-2.7-1-1.5 0-2.6.8-2.6 2s1.1 1.8 2.7 2.2c1.6.4 2.7.8 2.7 2.3s-1.3 2.5-3 2.5c-1.3 0-2.4-.4-3.1-1.2M12 5.5v13" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    sprout: (
      <>
        <path d="M12 22V10" />
        <path d="M12 14c-5 0-8-3-8-8 5 0 8 3 8 8ZM12 10c0-4 3-7 8-7 0 5-3 8-8 8" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    water: (
      <>
        <path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z" />
        <path d="M9 16c.5 1.5 1.5 2 3 2" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

/** GramSetu logo: a village bridge with a sprout growing from it (same artwork as /favicon.svg). */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="GramSetu logo">
      <defs>
        <linearGradient id="gs-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#43a047" />
          <stop offset="1" stopColor="#1f5f25" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#gs-logo-g)" />
      <path d="M32 40V25" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M32 32C23.5 32 20 26.5 20 19.5C28 19.5 32 24 32 32Z" fill="#fff" />
      <path d="M32 28C32 19.5 37 15 45.5 15C45.5 22.5 40.5 28 32 28Z" fill="#ffc83d" />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M8 40H56V53C56 54.7 54.7 56 53 56H11C9.3 56 8 54.7 8 53ZM18 56V51A14 7.5 0 0 1 46 51V56Z"
      />
    </svg>
  );
}

export function SoftButton({
  children,
  primary = false,
  active = false,
  icon,
  onClick,
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  primary?: boolean;
  active?: boolean;
  icon?: IconName;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`soft-button ${primary ? "primary" : ""} ${active ? "active" : ""} ${className}`}
    >
      {icon && <Icon name={icon} size={19} />}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({
  icon,
  label,
  onClick,
  active = false,
}: {
  icon: IconName;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      className={`icon-button ${active ? "active" : ""}`}
      onClick={onClick}
      aria-label={label}
    >
      <Icon name={icon} />
    </button>
  );
}

type FieldBase = { label: string; icon?: IconName; error?: string };

export function Field({
  label, icon, type = "text", value, onChange, placeholder, required, autoComplete, min, step, maxLength,
}: FieldBase & {
  type?: string; value: string; onChange: (v: string) => void; placeholder?: string;
  required?: boolean; autoComplete?: string; min?: string; step?: string; maxLength?: number;
}) {
  return (
    <label className="field-label">
      <span>{label}</span>
      <span className="input-wrap">
        {icon && <Icon name={icon} size={19} />}
        <input
          type={type} value={value} placeholder={placeholder} required={required}
          autoComplete={autoComplete} min={min} step={step} maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
    </label>
  );
}

export function SelectField({
  label, value, onChange, options, placeholder, required,
}: FieldBase & { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; required?: boolean }) {
  return (
    <label className="field-label">
      <span>{label}</span>
      <span className="input-wrap">
        <select value={value} required={required} onChange={(e) => onChange(e.target.value)}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </span>
    </label>
  );
}

export function TextAreaField({
  label, value, onChange, placeholder, required, maxLength,
}: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; maxLength?: number }) {
  return (
    <label className="field-label">
      <span>{label}</span>
      <textarea value={value} placeholder={placeholder} required={required} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function PageHeader({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <div className="page-header">
      <span className="kicker">{kicker}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "success"; children: ReactNode }) {
  return (
    <div className={`alert ${kind}`} role={kind === "error" ? "alert" : "status"}>
      <Icon name={kind === "error" ? "close" : "check"} size={16} />
      <span>{children}</span>
    </div>
  );
}

export function Loading({ text = "Loading…" }: { text?: string }) {
  return <div className="loading-note">{text}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty-note">{children}</div>;
}

export function StatCard({
  icon, value, label, note, color = "",
}: { icon: IconName; value: string | number; label: string; note: string; color?: string }) {
  return (
    <article className="soft-card stat-card">
      <span className={`feature-icon ${color}`}>
        <Icon name={icon} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <span>{note}</span>
      </div>
    </article>
  );
}

export const schemeIcon = (category: string): IconName =>
  ({ Farmers: "sprout", Women: "user", Students: "leaf", Elderly: "shield" } as Record<string, IconName>)[category] ?? "shield";

export const announcementIcon = (type: string): IconName =>
  ({ Water: "water", Meeting: "calendar", Electricity: "electricity", Event: "sprout" } as Record<string, IconName>)[type] ?? "bell";

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "Yesterday" : `${d} days ago`;
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
