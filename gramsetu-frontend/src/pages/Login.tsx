import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { homeFor, useAuth } from "../auth";
import type { Role } from "../api";
import { Brand } from "../layout";
import { Alert, Field, Icon, SoftButton, type IconName } from "../ui";
import { errMsg } from "../hooks";

const roles: { key: Role; label: string; icon: IconName }[] = [
  { key: "villager", label: "Villager", icon: "user" },
  { key: "admin", label: "Panchayat Admin", icon: "dashboard" },
  { key: "officer", label: "Agriculture Officer", icon: "sprout" },
];

// Where may this role go back to after logging in?
const canVisit = (role: Role, path: string) =>
  path.startsWith("/admin") ? role === "admin" : path.startsWith("/officer") ? role === "officer" : path.startsWith("/queries") ? role === "villager" : true;

export default function Login({ startInRegister = false }: { startInRegister?: boolean }) {
  const { user, ready, login, register: registerUser } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [role, setRole] = useState<Role>("villager");
  const [register, setRegister] = useState(startInRegister);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [village, setVillage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Already signed in? Go straight to your own area.
  if (ready && user && !busy) return <Navigate to={homeFor(user.role)} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const u = register ? await registerUser(name, identifier, password, village) : await login(identifier, password, role);
      navigate(from && canVisit(u.role, from) ? from : homeFor(u.role), { replace: true });
    } catch (x) {
      setError(errMsg(x));
      setBusy(false);
    }
  };

  const toggle = () => { setRegister(!register); setError(""); if (!register) setRole("villager"); };

  return (
    <main className="login-page">
      <Brand className="brand login-brand" />
      <form className="soft-card auth-card" onSubmit={submit}>
        <span className="auth-icon"><Icon name={register ? "plus" : "user"} size={28} /></span>
        <h1>{register ? "Create your account" : "Welcome back"}</h1>
        <p>{register ? "Join GramSetu to access services for your village." : "Sign in to access your village services."}</p>
        {!register && (
          <div className="role-selector">
            {roles.map((item) => (
              <button type="button" key={item.key} className={role === item.key ? "selected" : ""} onClick={() => setRole(item.key)}>
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
        {register && <Field label="Full name" placeholder="Enter your full name" icon="user" value={name} onChange={setName} required autoComplete="name" />}
        <Field label="Phone number or email" placeholder="10-digit mobile or email" icon="user" value={identifier} onChange={setIdentifier} required autoComplete="username" />
        <Field label="Password" placeholder={register ? "At least 8 characters" : "Enter your password"} type="password" icon="shield" value={password} onChange={setPassword} required autoComplete={register ? "new-password" : "current-password"} />
        {register && <Field label="Village" placeholder="Your village name" icon="leaf" value={village} onChange={setVillage} required />}
        {error && <Alert>{error}</Alert>}
        <SoftButton primary icon="arrow" type="submit" className="submit-button" disabled={busy}>
          {busy ? "Please wait…" : register ? "Register" : "Login securely"}
        </SoftButton>
        <div className="auth-switch">
          {register ? "Already have an account?" : "New to GramSetu?"}{" "}
          <button type="button" onClick={toggle}>{register ? "Login" : "Register now"}</button>
        </div>
        {register && <div className="secure-note">Registration is for villagers. Panchayat and agriculture staff accounts are created by the administrator.</div>}
        <div className="secure-note"><Icon name="shield" size={16} /> Your information is safely protected</div>
        <div className="auth-switch"><Link to="/">← Back to website</Link></div>
      </form>
    </main>
  );
}
