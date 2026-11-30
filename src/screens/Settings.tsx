import { useState } from "react";
import { ME, OTHER_USERS } from "../data/mock";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { TextField } from "../components/TextField";
import { Toggle } from "../components/Toggle";
import { useApp } from "../state/store";
import styles from "./Settings.module.css";

const MENU = [
  { id: "edit", label: "Edit profile" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy and security" },
  { id: "supervision", label: "Supervision" },
  { id: "login", label: "Login activity" },
  { id: "appearance", label: "Appearance" },
  { id: "help", label: "Help" },
  { id: "about", label: "About" },
] as const;
type SectionId = (typeof MENU)[number]["id"];

const RESERVED = new Set(OTHER_USERS.map((u) => u.handle));

interface PrefRow {
  key: string;
  title: string;
  description?: string;
  on: boolean;
}

const NOTIFICATION_PREFS: PrefRow[] = [
  { key: "likes", title: "Likes", description: "When someone likes your photos or reels.", on: true },
  { key: "comments", title: "Comments", description: "Replies and comments on your posts.", on: true },
  { key: "followers", title: "New followers", on: true },
  { key: "messages", title: "Direct messages", on: true },
];

const PRIVACY_PREFS: PrefRow[] = [
  { key: "private", title: "Private account", description: "Only people you approve can see your photos and videos.", on: false },
  { key: "activity", title: "Show activity status", description: "Let people you message see when you're active.", on: true },
];

function ToggleRow({ title, description, checked, onChange }: { title: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={styles.toggleRow}>
      <div className={styles.toggleText}>
        <span className={styles.toggleTitle}>{title}</span>
        {description && <span className={styles.toggleDesc}>{description}</span>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

/** The global dark-theme switch (the same setting appears under Edit profile and Appearance). */
function DarkModeRow({ description }: { description: string }) {
  const { state, dispatch } = useApp();
  return <ToggleRow title="Dark mode" description={description} checked={state.theme === "dark"} onChange={(v) => dispatch({ type: "theme", theme: v ? "dark" : "light" })} />;
}

/** A titled list of on/off preferences; the values are local to the section (no backend yet). */
function PrefsSection({ title, rows }: { title: string; rows: PrefRow[] }) {
  const [prefs, setPrefs] = useState(() => Object.fromEntries(rows.map((r) => [r.key, r.on])));
  return (
    <>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.form}>
        {rows.map((r) => (
          <ToggleRow key={r.key} title={r.title} description={r.description} checked={prefs[r.key]} onChange={(v) => setPrefs((p) => ({ ...p, [r.key]: v }))} />
        ))}
      </div>
    </>
  );
}

function EditProfile() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({ ...state.profile });
  const [errors, setErrors] = useState<{ username?: string; name?: string }>({});

  const submit = () => {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Your name can't be empty.";
    if (!/^[a-z0-9._]{3,30}$/.test(form.username)) next.username = "Use 3-30 lowercase letters, numbers, periods or underscores.";
    else if (RESERVED.has(form.username)) next.username = "That username is already taken.";
    setErrors(next);
    if (Object.keys(next).length) return;
    dispatch({ type: "profile", patch: { ...form, name: form.name.trim() } });
    dispatch({ type: "toast", message: "Profile saved." });
  };

  return (
    <>
      <h1 className={styles.title}>Edit profile</h1>
      <div className={styles.card}>
        <Avatar photo={ME.photo} size="l" />
        <div className={styles.cardText}>
          <span className={styles.cardName}>{state.profile.username}</span>
          <span className={styles.cardSub}>{state.profile.name}</span>
        </div>
        <Button onClick={() => dispatch({ type: "toast", message: "Photo upload isn't available yet." })}>Change photo</Button>
      </div>
      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        noValidate
      >
        <TextField id="name" label="Name" value={form.name} error={errors.name} onChange={(v) => setForm({ ...form, name: v })} />
        <TextField id="username" label="Username" value={form.username} error={errors.username} onChange={(v) => setForm({ ...form, username: v.toLowerCase() })} />
        <TextField id="website" label="Website" value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
        <TextField id="bio" label="Bio" value={form.bio} onChange={(v) => setForm({ ...form, bio: v.slice(0, 150) })} />
        <DarkModeRow description="Use the dark theme across Rustogram." />
        <ToggleRow
          title="Show account suggestions on profile"
          description="Choose whether people see similar account suggestions on your profile."
          checked={form.suggestions}
          onChange={(v) => setForm({ ...form, suggestions: v })}
        />
        <div>
          <Button type="submit">Submit</Button>
        </div>
      </form>
    </>
  );
}

function Appearance() {
  return (
    <>
      <h1 className={styles.title}>Appearance</h1>
      <div className={styles.form}>
        <DarkModeRow description="Switch between the light and dark theme." />
      </div>
    </>
  );
}

function About() {
  return (
    <>
      <h1 className={styles.title}>About</h1>
      <div className={styles.form}>
        <p className={styles.para}>Rustogram 0.1.0 — a desktop photo-sharing client built with Tauri, Rust and React.</p>
        <p className={styles.para}>Design tokens and components are mirrored from the “Rustogram — Desktop App” Figma file.</p>
      </div>
    </>
  );
}

function SectionBody({ section }: { section: SectionId }) {
  switch (section) {
    case "edit": return <EditProfile />;
    case "notifications": return <PrefsSection title="Notifications" rows={NOTIFICATION_PREFS} />;
    case "privacy": return <PrefsSection title="Privacy and security" rows={PRIVACY_PREFS} />;
    case "appearance": return <Appearance />;
    case "about": return <About />;
    default: return <EmptyState icon="info" title="Nothing here yet" body="This section will be available in a future version." />;
  }
}

export function Settings() {
  const [section, setSection] = useState<SectionId>("edit");

  return (
    <div className={styles.page}>
      <nav className={styles.menu} aria-label="Settings">
        <h2 className={styles.menuTitle}>Settings</h2>
        {MENU.map((m) => (
          <button key={m.id} type="button" className={`${styles.menuItem} ${section === m.id ? styles.selected : ""}`} aria-current={section === m.id ? "page" : undefined} onClick={() => setSection(m.id)}>
            {m.label}
          </button>
        ))}
      </nav>
      <section className={styles.content}>
        {/* keyed by section so each section starts with fresh local state */}
        <div className={styles.column} key={section}>
          <SectionBody section={section} />
        </div>
      </section>
    </div>
  );
}
