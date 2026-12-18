"use client";

import { useEffect, useState } from "react";
import { refreshSite } from "../../app/admin/actions";
import { useAdmin } from "./AdminShell";
import { Field, Loading, PageHead, useList } from "./ui";

const GROUPS = [
  {
    title: "Contact details",
    note: "Used in the top bar, footer, Contact page and the floating call and WhatsApp buttons.",
    fields: [
      { name: "phone", label: "Phone number", required: true },
      { name: "whatsapp", label: "WhatsApp number", required: true, hint: "Digits only, with country code: 918800711108" },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "address", label: "Office address", wide: true },
      { name: "officeHours", label: "Office hours", type: "textarea", rows: 2, wide: true },
      { name: "announcement", label: "Top bar message", wide: true, hint: "Leave empty to hide it." },
    ],
  },
  {
    title: "Social media",
    note: "A footer icon becomes a link once its address is filled in.",
    fields: [
      ["instagram", "Instagram"],
      ["youtube", "YouTube"],
      ["linkedin", "LinkedIn"],
      ["facebook", "Facebook"],
      ["x", "X"],
    ].map(([name, label]) => ({ name, label, type: "url", placeholder: "https://" })),
  },
  {
    title: "Policies",
    note: "Each policy gets its own page, linked from the footer, once it has text.",
    fields: [
      { name: "refundPolicy", label: "Return & refund policy", type: "textarea", rows: 8, wide: true },
      { name: "privacyPolicy", label: "Privacy policy", type: "textarea", rows: 8, wide: true },
    ],
  },
];
const NAMES = GROUPS.flatMap((g) => g.fields.map((f) => f.name));

const PASSWORD_FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password", minLength: 8, hint: "At least 8 characters" },
  { name: "repeat", label: "New password again", autoComplete: "new-password" },
];
const NO_PASSWORDS = { currentPassword: "", newPassword: "", repeat: "" };

function PasswordForm() {
  const { api, notify } = useAdmin();
  const [form, setForm] = useState(NO_PASSWORDS);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.newPassword !== form.repeat) {
      setError("The two new passwords are not the same");
      return;
    }
    try {
      await api("/auth/password", { method: "PUT", body: form });
      setForm(NO_PASSWORDS);
      notify("Password changed");
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form className="adm-panel" onSubmit={submit}>
      <h2>Your password</h2>
      <div className="adm-form">
        {PASSWORD_FIELDS.map((f) => (
          <Field
            key={f.name}
            field={{ ...f, type: "password", required: true }}
            value={form[f.name]}
            onChange={(v) => setForm((old) => ({ ...old, [f.name]: v }))}
          />
        ))}
      </div>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="adm-btn">
        Change password
      </button>
    </form>
  );
}

export default function SiteSettings() {
  const { api, notify } = useAdmin();
  const { rows: saved, setRows: setSaved, error, reload } = useList("/content/settings");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (saved) setForm(Object.fromEntries(NAMES.map((n) => [n, saved[n] || ""])));
  }, [saved]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setSaved(await api("/content/settings", { method: "PUT", body: form }));
      await refreshSite();
      notify("Settings saved");
    } catch (err) {
      notify(err.message, true);
    }
    setBusy(false);
  };

  return (
    <>
      <PageHead title="Settings" />
      {!form ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <form onSubmit={save}>
            {GROUPS.map((g) => (
              <section className="adm-panel" key={g.title}>
                <h2>{g.title}</h2>
                <p>{g.note}</p>
                <div className="adm-form">
                  {g.fields.map((f) => (
                    <Field key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm((old) => ({ ...old, [f.name]: v }))} />
                  ))}
                </div>
              </section>
            ))}
            <div className="adm-savebar">
              <button type="submit" className="adm-btn is-main" disabled={busy}>
                {busy ? "Saving…" : "Save settings"}
              </button>
            </div>
          </form>
          <PasswordForm />
        </>
      )}
    </>
  );
}
