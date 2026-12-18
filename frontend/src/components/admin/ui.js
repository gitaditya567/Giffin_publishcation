"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Download, Search, Upload, X } from "lucide-react";
import { formatPrice } from "../../lib/format";
import { useAdmin } from "./AdminShell";

export const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const money = formatPrice;

const STATUS = {
  pending: ["Pending", "warn"],
  "under-review": ["Under review", "info"],
  accepted: ["Accepted", "good"],
  rejected: ["Rejected", "bad"],
  processing: ["Processing", "warn"],
  shipped: ["Shipped", "info"],
  delivered: ["Delivered", "good"],
  cancelled: ["Cancelled", "bad"],
  paid: ["Paid", "good"],
  failed: ["Failed", "bad"],
  new: ["New", "warn"],
  read: ["Read", "info"],
  replied: ["Replied", "good"],
};
export const statusName = (s) => STATUS[s]?.[0] || s;
export const Status = ({ value }) => <span className={`adm-status is-${STATUS[value]?.[1]}`}>{statusName(value)}</span>;

/** Loads data from the API and keeps it in state. */
export function useList(path) {
  const { api } = useAdmin();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    try {
      setRows(await api(path));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [api, path]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { rows, setRows, error, reload };
}

export function PageHead({ title, count, children }) {
  return (
    <div className="adm-head">
      <h1>
        {title} {count !== undefined && <small>{count}</small>}
      </h1>
      <div className="adm-head-actions">{children}</div>
    </div>
  );
}

export function Loading({ error, onRetry }) {
  if (!error)
    return (
      <p className="adm-empty" role="status">
        Loading…
      </p>
    );
  return (
    <div className="adm-empty" role="alert">
      <p>{error}</p>
      <button type="button" className="adm-btn" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

/** Window over the page. `dirty` asks before unsaved work is lost. */
export function Dialog({ title, onClose, dirty = false, small = false, footer, children, onSubmit }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  const close = () => {
    if (!dirty || window.confirm("Close without saving your changes?")) onClose();
  };
  const Body = onSubmit ? "form" : "div";
  return (
    <dialog
      ref={ref}
      className={`adm-dialog ${small ? "is-small" : ""}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        if (e.target !== ref.current) return; // e.g. the file picker was cancelled
        e.preventDefault();
        close();
      }}
    >
      <Body
        className="adm-dialog-body"
        {...(onSubmit && {
          onSubmit: (e) => {
            e.preventDefault();
            onSubmit();
          },
        })}
      >
        <div className="adm-dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="adm-icon" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="adm-dialog-scroll">{children}</div>
        <div className="adm-dialog-foot">
          {footer}
          <button type="button" className="adm-btn" onClick={close}>
            {onSubmit || footer ? "Cancel" : "Close"}
          </button>
        </div>
      </Body>
    </dialog>
  );
}

export function ConfirmDelete({ name, onConfirm, onClose }) {
  const { notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      await onConfirm();
      notify("Deleted");
    } catch (err) {
      notify(err.message, true);
    }
    onClose();
  };
  return (
    <Dialog
      small
      title="Delete this permanently?"
      onClose={onClose}
      footer={
        <button type="button" className="adm-btn is-danger" disabled={busy} onClick={remove}>
          Delete
        </button>
      }
    >
      <p>
        <strong>{name}</strong> will be removed. This cannot be undone.
      </p>
    </Dialog>
  );
}

function ImageInput({ id, value, onChange, required }) {
  const { api, notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append("image", file);
      onChange((await api("/admin/images", { method: "POST", body })).url);
    } catch (err) {
      notify(err.message, true);
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  return (
    <div className="adm-image">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="" /> : <span className="adm-image-none">No image</span>}
      <div>
        <button type="button" className="adm-btn" disabled={busy} onClick={() => fileRef.current.click()}>
          <Upload size={16} /> {busy ? "Uploading…" : "Upload image"}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
        <input
          id={id}
          type="text"
          value={value}
          required={required}
          placeholder="or paste an image link"
          onChange={(e) => onChange(e.target.value)}
        />
        <small>JPG, PNG or WebP, up to 5 MB</small>
      </div>
    </div>
  );
}

/** One labelled form control, described by a field from sections.js */
export function Field({ field, value, onChange, suggestions = [] }) {
  const id = useId();
  const { label, type = "text", hint, wide, options, rows, required, placeholder, min, max, step, autoComplete, minLength } = field;
  const common = { id, value, required, placeholder, onChange: (e) => onChange(e.target.value) };

  if (type === "checkbox")
    return (
      <label className="adm-check is-wide">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    );

  return (
    <div className={`adm-field ${wide ? "is-wide" : ""}`}>
      <label htmlFor={id}>
        {label} {!required && type !== "select" && <i>optional</i>}
      </label>
      {type === "textarea" ? (
        <textarea {...common} rows={rows} />
      ) : type === "select" ? (
        <select {...common}>
          {options.map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
      ) : type === "image" ? (
        <ImageInput id={id} value={value} onChange={onChange} required={required} />
      ) : (
        <input
          {...common}
          type={type}
          min={min}
          max={max}
          step={step}
          minLength={minLength}
          autoComplete={autoComplete || "off"}
          list={suggestions.length ? `${id}-list` : undefined}
        />
      )}
      {suggestions.length > 0 && (
        <datalist id={`${id}-list`}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function SearchBox({ value, onChange, label }) {
  return (
    <label className="adm-search">
      <Search size={16} aria-hidden="true" />
      <input type="search" value={value} placeholder={label} aria-label={label} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Downloads rows as a spreadsheet file. columns: [[heading, row => value], …] */
function ExportButton({ rows, columns, name }) {
  const download = () => {
    const cell = (v) => {
      let s = String(v ?? "");
      if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheets from running text as a formula
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [columns.map(([h]) => cell(h)), ...rows.map((r) => columns.map(([, get]) => cell(get(r))))]
      .map((line) => line.join(","))
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${name}-${new Date().toLocaleDateString("en-CA")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <button type="button" className="adm-btn" onClick={download} disabled={!rows.length}>
      <Download size={16} /> Export
    </button>
  );
}

/**
 * Searchable table of requests or users. Clicking a row opens it.
 * columns: [{ label, get: row => node, minor }]   filters: [[value, label]] matched with filterBy(row)
 */
export function Records({ title, list, columns, filters, filterBy, searchIn, onOpen, exportColumns, actions, empty }) {
  const { rows, error, reload } = list;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = (rows || []).filter(
    (r) => (!filter || filterBy(r) === filter) && (!q || searchIn(r).join(" ").toLowerCase().includes(q))
  );
  return (
    <>
      <PageHead title={title} count={rows?.length}>
        <ExportButton rows={shown} columns={exportColumns} name={title.toLowerCase()} />
        {actions}
      </PageHead>
      {!rows ? (
        <Loading error={error} onRetry={reload} />
      ) : (
        <>
          <div className="adm-tools">
            <div className="adm-filters" role="group" aria-label="Filter">
              {[["", "All"], ...filters].map(([value, label]) => (
                <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
                  {label} <span>{value ? rows.filter((r) => filterBy(r) === value).length : rows.length}</span>
                </button>
              ))}
            </div>
            <SearchBox value={query} onChange={setQuery} label={`Search ${title.toLowerCase()}`} />
          </div>
          {shown.length === 0 ? (
            <p className="adm-empty">{rows.length ? "Nothing matches this search or filter." : empty}</p>
          ) : (
            <table className="adm-table">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.label} className={c.minor ? "is-minor" : ""}>
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row._id} onClick={() => onOpen(row)}>
                    {columns.map((c, i) => (
                      <td key={c.label} className={c.minor ? "is-minor" : ""}>
                        {i === 0 ? (
                          <button type="button" className="adm-open">
                            {c.get(row)}
                          </button>
                        ) : (
                          c.get(row)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}
