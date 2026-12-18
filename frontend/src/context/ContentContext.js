"use client";

import { createContext, useContext } from "react";

const ContentContext = createContext(null);

export function ContentProvider({ content, children }) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

/** Content managed in the admin panel: posts, reviews, gallery, team, packages, faqs, shelf, settings. */
export const useContent = () => useContext(ContentContext);

/** Contact details with ready-made links. */
export function useContact() {
  const { settings } = useContent();
  return {
    ...settings,
    phoneHref: `tel:${settings.phone.replace(/[^\d+]/g, "")}`,
    mailHref: `mailto:${settings.email}`,
    whatsappHref: (message) =>
      `https://wa.me/${settings.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`,
  };
}
