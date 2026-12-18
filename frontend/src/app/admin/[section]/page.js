"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import ContentManager from "../../../components/admin/ContentManager";
import { Messages, Orders, Submissions } from "../../../components/admin/Requests";
import SiteSettings from "../../../components/admin/SiteSettings";
import Users from "../../../components/admin/Users";
import { CONTENT, labelOf } from "../../../components/admin/sections";

const SCREENS = { submissions: Submissions, orders: Orders, messages: Messages, users: Users, settings: SiteSettings };

export default function AdminSection({ params }) {
  const { section } = use(params);
  if (Object.hasOwn(CONTENT, section))
    return <ContentManager key={section} section={CONTENT[section]} title={labelOf(section)} />;
  if (!Object.hasOwn(SCREENS, section)) notFound();
  const Screen = SCREENS[section];
  return <Screen />;
}
