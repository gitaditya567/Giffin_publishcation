import { notFound } from "next/navigation";
import { getContent } from "../../../lib/content";

const POLICIES = {
  privacy: { title: "Privacy Policy", field: "privacyPolicy" },
  refunds: { title: "Return & Refund Policy", field: "refundPolicy" },
};

export async function generateMetadata({ params }) {
  const policy = POLICIES[(await params).slug];
  return policy ? { title: `${policy.title} | Griffin Publication` } : {};
}

// The text comes from Site settings in the admin panel
export default async function PolicyPage({ params }) {
  const { slug } = await params;
  const policy = Object.hasOwn(POLICIES, slug) ? POLICIES[slug] : null;
  const text = policy && (await getContent()).settings[policy.field];
  if (!text) notFound();

  return (
    <article className="post">
      <header className="post-head wrap">
        <h1>{policy.title}</h1>
      </header>
      <div className="post-body">
        <p style={{ whiteSpace: "pre-line" }}>{text}</p>
      </div>
    </article>
  );
}
