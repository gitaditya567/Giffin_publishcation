"use client";

import Link from "next/link";
import { useAdmin } from "../../components/admin/AdminShell";
import { day, Loading, money, PageHead, Status, useList } from "../../components/admin/ui";

function Queue({ title, total, href, rows, empty, name, detail, status }) {
  return (
    <section className="adm-panel adm-queue">
      <div className="adm-queue-head">
        <h2>{title}</h2>
        <Link href={href}>See all</Link>
      </div>
      {rows.length === 0 ? (
        <p>{empty}</p>
      ) : (
        <ul>
          {rows.map((r) => (
            <li key={r._id}>
              <div>
                <strong>{name(r)}</strong>
                <span>{detail(r)}</span>
              </div>
              <Status value={status(r)} />
            </li>
          ))}
          {total > rows.length && <li className="adm-more">and {total - rows.length} more</li>}
        </ul>
      )}
    </section>
  );
}

export default function AdminOverview() {
  const { user } = useAdmin();
  const { rows: data, error, reload } = useList("/admin/overview");
  if (!data) return <Loading error={error} onRetry={reload} />;
  const { counts } = data;
  const totals = [
    ["Paid orders", money(counts.sales), "/admin/orders"],
    ["Books", counts.books, "/admin/books"],
    ["Journals", counts.journals, "/admin/journals"],
    ["Accounts", counts.users, "/admin/users"],
  ];

  return (
    <>
      <PageHead title={`Welcome, ${user.name}`} />
      <div className="adm-totals">
        {totals.map(([label, value, href]) => (
          <Link href={href} key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <div className="adm-queues">
        <Queue
          title="New messages"
          href="/admin/messages"
          rows={data.messages}
          total={counts.messages}
          empty="No unread messages."
          name={(m) => m.name}
          detail={(m) => `${m.subject} · ${day(m.createdAt)}`}
          status={(m) => m.status || "new"}
        />
        <Queue
          title="Submissions to review"
          href="/admin/submissions"
          rows={data.submissions}
          total={counts.submissions}
          empty="Nothing is waiting for a decision."
          name={(s) => s.title}
          detail={(s) => `${s.authors} · ${day(s.createdAt)}`}
          status={(s) => s.status}
        />
        <Queue
          title="Orders to send"
          href="/admin/orders"
          rows={data.orders}
          total={counts.orders}
          empty="Every order has been handled."
          name={(o) => o.user?.name || "Account removed"}
          detail={(o) => `${money(o.totalAmount)} · ${day(o.createdAt)}`}
          status={(o) => o.orderStatus}
        />
      </div>
    </>
  );
}
