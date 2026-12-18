"use client";

import { useState } from "react";
import { FileDown, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useAdmin } from "./AdminShell";
import { ConfirmDelete, day, Dialog, Field, money, Records, Status, statusName, useList } from "./ui";
import { FORMAT_NAMES } from "../../lib/books";

const options = (values) => values.map((v) => [v, statusName(v)]);
const SUBMISSION = ["pending", "under-review", "accepted", "rejected"];
const ORDER = ["processing", "shipped", "delivered", "cancelled"];
const PAYMENT = ["pending", "paid", "failed"];
const MESSAGE = ["new", "read", "replied"];
const KIND = { book: "Book", chapter: "Chapter", journal: "Journal article" };

const Person = ({ user }) =>
  user ? (
    <>
      {user.name}
      <small>{user.email}</small>
    </>
  ) : (
    "Account removed"
  );

const Facts = ({ items }) => (
  <dl className="adm-facts">
    {items
      .filter(([, v]) => v)
      .map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
  </dl>
);

/** Window for one request: read-only details above, editable fields below. */
function RequestDialog({ title, path, fields, item, onClose, onSaved, children, extra }) {
  const { api, notify, refreshCounts } = useAdmin();
  const [start] = useState(() => Object.fromEntries(fields.map((f) => [f.name, item[f.name] || ""])));
  const [form, setForm] = useState(start);
  const [busy, setBusy] = useState(false);
  const dirty = fields.some((f) => form[f.name] !== start[f.name]);
  const save = async () => {
    setBusy(true);
    try {
      await api(`${path}/${item._id}`, { method: "PUT", body: form });
      notify("Changes saved");
      refreshCounts();
      onSaved();
    } catch (err) {
      notify(err.message, true);
      setBusy(false);
    }
  };
  return (
    <Dialog
      title={title}
      dirty={dirty}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          {extra}
          <button type="submit" className="adm-btn is-main" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      {children}
      <div className="adm-form">
        {fields.map((f) => (
          <Field key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm((old) => ({ ...old, [f.name]: v }))} />
        ))}
      </div>
    </Dialog>
  );
}

export function Submissions() {
  const list = useList("/submissions");
  const [open, setOpen] = useState(null);
  return (
    <>
      <Records
        title="Submissions"
        list={list}
        empty="No manuscripts yet. They appear here when an author submits one."
        filters={options(SUBMISSION)}
        filterBy={(s) => s.status}
        searchIn={(s) => [s.title, s.authors, s.targetPublication, s.submittedBy?.name, s.submittedBy?.email]}
        onOpen={setOpen}
        columns={[
          { label: "Title", get: (s) => <>{s.title}<small>{KIND[s.type]}</small></> },
          { label: "Sent by", get: (s) => <Person user={s.submittedBy} />, minor: true },
          { label: "For", get: (s) => s.targetPublication, minor: true },
          { label: "Received", get: (s) => day(s.createdAt), minor: true },
          { label: "Status", get: (s) => <Status value={s.status} /> },
        ]}
        exportColumns={[
          ["Title", (s) => s.title],
          ["Type", (s) => KIND[s.type]],
          ["Authors", (s) => s.authors],
          ["For", (s) => s.targetPublication],
          ["Sent by", (s) => s.submittedBy?.name],
          ["Email", (s) => s.submittedBy?.email],
          ["Received", (s) => day(s.createdAt)],
          ["Status", (s) => statusName(s.status)],
          ["Comments", (s) => s.adminComments],
        ]}
      />
      {open && (
        <RequestDialog
          title={open.title}
          path="/submissions"
          item={open}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            list.reload();
          }}
          fields={[
            { name: "status", label: "Decision", type: "select", options: options(SUBMISSION) },
            { name: "adminComments", label: "Comments for the author", type: "textarea", rows: 4, wide: true, hint: "The author sees this on their dashboard." },
          ]}
        >
          <Facts
            items={[
              ["Type", KIND[open.type]],
              ["For", open.targetPublication],
              ["Authors", open.authors],
              ["Sent by", open.submittedBy && `${open.submittedBy.name}, ${open.submittedBy.email}`],
              ["Received", day(open.createdAt)],
            ]}
          />
          <h3>Abstract</h3>
          <p className="adm-text">{open.abstract}</p>
          <a className="adm-btn" href={open.fileUrl} target="_blank" rel="noopener noreferrer">
            <FileDown size={16} /> Open manuscript
          </a>
        </RequestDialog>
      )}
    </>
  );
}

const orderNumber = (o) => `#${o._id.slice(-6).toUpperCase()}`;
const orderItems = (o) => o.items.map((i) => `${i.book?.title || "Removed book"} × ${i.quantity}`);
const orderAddress = (o) => {
  const a = o.shippingAddress || {};
  return [a.street, a.city, a.state, a.zipCode, a.country].filter(Boolean).join(", ");
};

export function Orders() {
  const list = useList("/orders");
  const [open, setOpen] = useState(null);
  return (
    <>
      <Records
        title="Orders"
        list={list}
        empty="No orders yet. They appear here when someone buys from the book store."
        filters={options(ORDER)}
        filterBy={(o) => o.orderStatus}
        searchIn={(o) => [orderNumber(o), o.user?.name, o.user?.email, ...orderItems(o)]}
        onOpen={setOpen}
        columns={[
          { label: "Order", get: (o) => <>{orderNumber(o)}<small>{day(o.createdAt)}</small></> },
          { label: "Customer", get: (o) => <Person user={o.user} />, minor: true },
          { label: "Books", get: (o) => orderItems(o).join(", "), minor: true },
          { label: "Total", get: (o) => money(o.totalAmount) },
          { label: "Payment", get: (o) => <Status value={o.paymentStatus} />, minor: true },
          { label: "Delivery", get: (o) => <Status value={o.orderStatus} /> },
        ]}
        exportColumns={[
          ["Order", (o) => orderNumber(o)],
          ["Date", (o) => day(o.createdAt)],
          ["Customer", (o) => o.user?.name],
          ["Email", (o) => o.user?.email],
          ["Books", (o) => orderItems(o).join("; ")],
          ["Total", (o) => o.totalAmount],
          ["Payment", (o) => statusName(o.paymentStatus)],
          ["Delivery", (o) => statusName(o.orderStatus)],
          ["Address", orderAddress],
        ]}
      />
      {open && (
        <RequestDialog
          title={`Order ${orderNumber(open)}`}
          path="/orders"
          item={open}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            list.reload();
          }}
          fields={[
            { name: "orderStatus", label: "Delivery", type: "select", options: options(ORDER) },
            { name: "paymentStatus", label: "Payment", type: "select", options: options(PAYMENT) },
          ]}
        >
          <Facts
            items={[
              ["Customer", open.user ? `${open.user.name}, ${open.user.email}` : "Account removed"],
              ["Deliver to", orderAddress(open)],
              ["Placed on", day(open.createdAt)],
              ["Total", money(open.totalAmount)],
            ]}
          />
          <h3>Books</h3>
          <ul className="adm-lines">
            {open.items.map((i, n) => (
              <li key={n}>
                <span>
                  {i.book?.title || "Removed book"}{i.format ? ` (${FORMAT_NAMES[i.format]})` : ""} × {i.quantity}
                </span>
                <span>{money(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
        </RequestDialog>
      )}
    </>
  );
}

const messageStatus = (m) => m.status || "new";

export function Messages() {
  const { api, refreshCounts } = useAdmin();
  const list = useList("/contacts");
  const [open, setOpen] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const openMessage = async (m) => {
    const isNew = messageStatus(m) === "new";
    setOpen(isNew ? { ...m, status: "read" } : m);
    if (!isNew) return;
    try {
      await api(`/contacts/${m._id}`, { method: "PUT", body: { status: "read" } });
      list.reload();
      refreshCounts();
    } catch {
      /* it simply stays marked as new */
    }
  };
  const digits = open?.phone?.replace(/\D/g, "") || "";
  const whatsapp = digits.length === 10 ? `91${digits}` : digits; // ten digits: an Indian number without country code

  return (
    <>
      <Records
        title="Messages"
        list={list}
        empty="No messages yet. They appear here when someone uses the Contact page."
        filters={options(MESSAGE)}
        filterBy={messageStatus}
        searchIn={(m) => [m.name, m.email, m.phone, m.subject, m.message]}
        onOpen={openMessage}
        columns={[
          { label: "From", get: (m) => <>{m.name}<small>{m.email}</small></> },
          { label: "Interested in", get: (m) => m.subject, minor: true },
          { label: "Phone", get: (m) => m.phone, minor: true },
          { label: "Received", get: (m) => day(m.createdAt), minor: true },
          { label: "Status", get: (m) => <Status value={messageStatus(m)} /> },
        ]}
        exportColumns={[
          ["Name", (m) => m.name],
          ["Email", (m) => m.email],
          ["Phone", (m) => m.phone],
          ["Interested in", (m) => m.subject],
          ["Message", (m) => m.message],
          ["Received", (m) => day(m.createdAt)],
          ["Status", (m) => statusName(messageStatus(m))],
          ["Note", (m) => m.adminNote],
        ]}
      />
      {open && (
        <RequestDialog
          title={open.name}
          path="/contacts"
          item={open}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            list.reload();
          }}
          extra={
            <button
              type="button"
              className="adm-btn is-danger is-left"
              onClick={() => {
                setDeleting(open);
                setOpen(null);
              }}
            >
              <Trash2 size={16} /> Delete
            </button>
          }
          fields={[
            { name: "status", label: "Status", type: "select", options: options(MESSAGE) },
            { name: "adminNote", label: "Private note", type: "textarea", rows: 3, wide: true, hint: "Only admins can see this." },
          ]}
        >
          <Facts
            items={[
              ["Interested in", open.subject],
              ["Email", open.email],
              ["Phone", open.phone],
              ["Received", day(open.createdAt)],
            ]}
          />
          <p className="adm-text">{open.message}</p>
          <div className="adm-row">
            <a className="adm-btn" href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}>
              <Mail size={16} /> Email
            </a>
            {whatsapp && (
              <a className="adm-btn" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
            {digits && (
              <a className="adm-btn" href={`tel:${open.phone.replace(/[^\d+]/g, "")}`}>
                <Phone size={16} /> Call
              </a>
            )}
          </div>
        </RequestDialog>
      )}
      {deleting && (
        <ConfirmDelete
          name={`The message from ${deleting.name}`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await api(`/contacts/${deleting._id}`, { method: "DELETE" });
            list.reload();
            refreshCounts();
          }}
        />
      )}
    </>
  );
}
