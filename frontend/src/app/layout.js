import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "../context/AppContext";
import { ContentProvider } from "../context/ContentContext";
import { getContent } from "../lib/content";
import PublicOnly from "../components/PublicOnly";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import Footer from "../components/Footer";
import FloatWidgets from "../components/FloatWidgets";
import RevealObserver from "../components/RevealObserver";
import InteractiveFX from "../components/InteractiveFX";
import PageLoader from "../components/PageLoader";
import CustomCursor from "../components/CustomCursor";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Griffin Publication | Elevate Your Academic & Research Publications",
  description: "Griffin Publication supports authors, researchers, and institutions with ethical, transparent, and timely academic publishing solutions.",
  keywords: "academic publishing, research journals, publish book, publish book chapter, academic books, book store",
};

export const viewport = {
  themeColor: "#faf7f2",
};

export default async function RootLayout({ children }) {
  const { posts, ...content } = await getContent();
  // article text is only needed on the article page itself
  const shared = { ...content, posts: posts.map(({ body, ...post }) => post) };

  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        {/* Enable scroll-reveal styles before first paint (no-JS users still see everything). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('reveal-ready')" }} />
        <noscript>
          <style>{".pl{display:none}"}</style>
        </noscript>
        <PublicOnly>
          <PageLoader />
          <CustomCursor />
        </PublicOnly>
        <ContentProvider content={shared}>
        <AppProvider>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <PublicOnly>
              <Header />
              <Breadcrumbs />
            </PublicOnly>
            <main style={{ flex: 1 }}>{children}</main>
            <PublicOnly>
              <FloatWidgets />
              <Footer />
            </PublicOnly>
          </div>
          <PublicOnly>
            <RevealObserver />
            <InteractiveFX />
          </PublicOnly>
        </AppProvider>
        </ContentProvider>
      </body>
    </html>
  );
}
