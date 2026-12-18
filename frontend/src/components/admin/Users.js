"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAdmin } from "./AdminShell";
import { ConfirmDelete, day, Dialog, Field, Records, useList } from "./ui";

const ROLES = [
  ["user", "Reader"],
  ["author", "Author"],
  ["admin", "Admin"],
];
const roleName = (role) => ROLES.find(([v]) => v === role)?.[1];

function UserDialog({ item, onClose, onSaved, onDelete }) {
  const { api, notify, user: me } = useAdmin();
  const [form, setForm] = useState({ name: item?.name || "", email: item?.email || "", role: item?.role || "user", password: "" });
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "role", label: "Role", type: "select", options: ROLES, hint: "Admins can change everything in this panel." },
    {
      name: "password",
      label: item ? "New password" : "Password",
      type: "password",
      autoComplete: "new-password",
      minLength: 8,
      required: !item,
      hint: item ? "Leave empty to keep the current one." : "At least 8 characters.",
    },
  ];
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api(item ? `/admin/users/${item._id}` : "/admin/users", { method: item ? "PUT" : "POST", body: form });
      notify(item ? "Changes saved" : "Account created");
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <Dialog
      title={item ? item.name : "Add user"}
      dirty={touched}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          {item && item._id !== me.id && (
            <button type="button" className="adm-btn is-danger is-left" onClick={onDelete}>
              <Trash2 size={16} /> Delete
            </button>
          )}
          <button type="submit" className="adm-btn is-main" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <div className="adm-form">
        {fields.map((f) => (
          <Field
            key={f.name}
            field={f}
            value={form[f.name]}
            onChange={(v) => {
              setTouched(true);
              setForm((old) => ({ ...old, [f.name]: v }));
            }}
          />
        ))}
      </div>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  );
}

export default function Users() {
  const { api, refreshCounts } = useAdmin();
  const list = useList("/admin/users");
  const [open, setOpen] = useState(null); // account, or "new"
  const [deleting, setDeleting] = useState(null);
  const done = () => {
    setOpen(null);
    list.reload();
    refreshCounts();
  };
  return (
    <>
      <Records
        title="Users"
        list={list}
        empty="No accounts yet."
        filters={ROLES}
        filterBy={(u) => u.role}
        searchIn={(u) => [u.name, u.email]}
        onOpen={setOpen}
        actions={
          <button type="button" className="adm-btn is-main" onClick={() => setOpen("new")}>
            <Plus size={16} /> Add user
          </button>
        }
        columns={[
          { label: "Name", get: (u) => <>{u.name}<small>{u.email}</small></> },
          { label: "Role", get: (u) => roleName(u.role) },
          { label: "Joined", get: (u) => day(u.createdAt), minor: true },
        ]}
        exportColumns={[
          ["Name", (u) => u.name],
          ["Email", (u) => u.email],
          ["Role", (u) => roleName(u.role)],
          ["Joined", (u) => day(u.createdAt)],
        ]}
      />
      {open && (
        <UserDialog
          item={open === "new" ? null : open}
          onClose={() => setOpen(null)}
          onSaved={done}
          onDelete={() => {
            setDeleting(open);
            setOpen(null);
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          name={`The account of ${deleting.name}`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await api(`/admin/users/${deleting._id}`, { method: "DELETE" });
            done();
          }}
        />
      )}
    </>
  );
}
