"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { refreshSite } from "../../app/admin/actions";
import { useAdmin } from "./AdminShell";
import { ConfirmDelete, Dialog, Field, Loading, PageHead, SearchBox, useList } from "./ui";

const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function Editor({ section, item, rows, onClose, onSaved }) {
  const { api, notify } = useAdmin();
  const { fields, one, site, api: path } = section;
  const [form, setForm] = useState(() =>
    Object.fromEntries(
      fields.map((f) => {
        if (item) return [f.name, f.toForm ? f.toForm(item[f.name]) : item[f.name] ?? ""];
        return [f.name, (typeof f.initial === "function" ? f.initial() : f.initial) ?? ""];
      })
    )
  );
  const [published, setPublished] = useState(item ? item.published : true);
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (name, value) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setForm((old) => {
      const next = { ...old, [name]: value };
      // a new item's web address follows its title until it is edited by hand
      for (const f of fields) if (f.from === name && !item && !touched[f.name]) next[f.name] = slugify(value);
      return next;
    });
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(
        fields.map((f) => {
          const v = form[f.name];
          if (f.fromForm) return [f.name, f.fromForm(v)];
          return [f.name, f.type === "number" ? (v === "" || v == null ? null : Number(v)) : f.type === "checkbox" ? !!v : v];
        })
      );
      if (site) body.published = published;
      await api(item ? `${path}/${item._id}` : path, { method: item ? "PUT" : "POST", body });
      if (site) await refreshSite();
      notify(item ? "Changes saved" : `New ${one} added`);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={`${item ? "Edit" : "Add"} ${one}`}
      dirty={Object.keys(touched).length > 0}
      onClose={onClose}
      onSubmit={save}
      footer={
        <button type="submit" className="adm-btn is-main" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
      }
    >
      <div className="adm-form">
        {fields.map((f) => (
          <Field
            key={f.name}
            field={f}
            value={form[f.name]}
            onChange={(v) => change(f.name, v)}
            suggestions={f.suggest ? [...new Set([...(Array.isArray(f.suggest) ? f.suggest : []), ...rows.map((r) => r[f.name]).filter(Boolean)])] : []}
          />
        ))}
        {site && (
          <Field
            field={{ type: "checkbox", label: "Show on the website" }}
            value={published}
            onChange={(v) => {
              setPublished(v);
              setTouched((t) => ({ ...t, published: true }));
            }}
          />
        )}
      </div>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  );
}

export default function ContentManager({ section, title }) {
  const { api, notify, refreshCounts } = useAdmin();
  const { rows, setRows, error, reload } = useList(section.api);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // item, or "new"
  const [deleting, setDeleting] = useState(null);

  const q = query.trim().toLowerCase();
  const shown = (rows || []).filter((r) => !q || `${r[section.title]} ${section.detail(r)}`.toLowerCase().includes(q));

  const move = async (item, by) => {
    const next = [...rows];
    const from = next.indexOf(item);
    next.splice(from, 1);
    next.splice(from + by, 0, item);
    setRows(next);
    try {
      await api(`${section.api}/order`, { method: "PUT", body: { ids: next.map((r) => r._id) } });
      await refreshSite();
    } catch (err) {
      notify(err.message, true);
      reload();
    }
  };

  return (
    <>
      <PageHead title={title} count={rows?.length}>
        <button type="button" className="adm-btn is-main" onClick={() => setEditing("new")} disabled={!rows}>
          <Plus size={16} /> Add {section.one}
        </button>
      </PageHead>
      {section.note && <p className="adm-note">{section.note}</p>}

      {!rows ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <div className="adm-tools">
            <SearchBox value={query} onChange={setQuery} label={`Search ${title.toLowerCase()}`} />
          </div>
          {shown.length === 0 ? (
            <p className="adm-empty">
              {rows.length ? "Nothing matches this search." : `Nothing here yet. Use “Add ${section.one}” to create the first one.`}
            </p>
          ) : (
            <ul className="adm-items">
              {shown.map((item) => {
                const name = item[section.title];
                const at = rows.indexOf(item);
                return (
                  <li key={item._id}>
                    {section.image &&
                      (item[section.image] ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={item[section.image]} alt="" loading="lazy" />
                      ) : (
                        <span className="adm-thumb-none" />
                      ))}
                    <button type="button" className="adm-item-text" onClick={() => setEditing(item)}>
                      <strong>{name}</strong>
                      <span>{section.detail(item)}</span>
                    </button>
                    {section.site && !item.published && <span className="adm-status is-off">Hidden</span>}
                    <div className="adm-item-actions">
                      {section.ordered && !q && (
                        <>
                          <button type="button" className="adm-icon" disabled={at === 0} onClick={() => move(item, -1)} aria-label={`Move ${name} up`} title="Move up">
                            <ArrowUp size={17} />
                          </button>
                          <button type="button" className="adm-icon" disabled={at === rows.length - 1} onClick={() => move(item, 1)} aria-label={`Move ${name} down`} title="Move down">
                            <ArrowDown size={17} />
                          </button>
                        </>
                      )}
                      {section.view && item.published && (
                        <a className="adm-icon" href={section.view(item)} target="_blank" rel="noopener noreferrer" aria-label={`View ${name} on the website`} title="View on the website">
                          <ExternalLink size={17} />
                        </a>
                      )}
                      <button type="button" className="adm-icon" onClick={() => setEditing(item)} aria-label={`Edit ${name}`} title="Edit">
                        <Pencil size={17} />
                      </button>
                      <button type="button" className="adm-icon is-danger" onClick={() => setDeleting(item)} aria-label={`Delete ${name}`} title="Delete">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {editing && (
        <Editor
          section={section}
          item={editing === "new" ? null : editing}
          rows={rows}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
            refreshCounts();
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          name={deleting[section.title]}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await api(`${section.api}/${deleting._id}`, { method: "DELETE" });
            if (section.site) await refreshSite();
            reload();
            refreshCounts();
          }}
        />
      )}
    </>
  );
}
