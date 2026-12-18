"use server";

import { revalidateTag } from "next/cache";

/** Makes the public site load fresh content on its next visit. */
export async function refreshSite() {
  revalidateTag("content");
}
