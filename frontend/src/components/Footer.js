"use client";

import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight, ArrowUpRight } from "lucide-react";
import SectionDivider from "./SectionDivider";
import { useContact } from "../context/ContentContext";

// Policy text and social links come from Site settings in the admin panel. Until they are filled in,
// these show without a link.
const quickLinks = [
  { label: "Publishing Packages 2026", href: "/publish-book#packages" },
  { label: "Submission Guidelines", href: "/publish-book#submission-guidelines" },
  { label: "Author Portal Login", href: "/login" },
  { label: "Return & Refund Policy", href: "/policies/refunds", needs: "refundPolicy" },
  { label: "Privacy Policy", href: "/policies/privacy", needs: "privacyPolicy" },
];

const socialLinks = [
  {
    label: "Instagram",
    key: "instagram",
    path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z",
  },
  {
    label: "YouTube",
    key: "youtube",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
  {
    label: "LinkedIn",
    key: "linkedin",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    label: "Facebook",
    key: "facebook",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
  {
    label: "X",
    key: "x",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
];

function SocialIcon({ path }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export default function Footer() {
  const contact = useContact();

  return (
    <footer className="footer">
      <SectionDivider icon="library" />
      {/* CTA band overlapping the top edge */}
      <div className="footer-cta">
        <div className="footer-cta-card reveal reveal-zoom">
          <div>
            <h3>
              Your Words. Your Ideas. <em>Your Legacy.</em>
            </h3>
            <p>Griffin Publication &ndash; Where Every Story Finds Its Voice.</p>
          </div>
          <div className="footer-cta-actions">
            <Link href="/publish-book" className="btn btn-primary">
              Submit a proposal <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Talk to an editor
            </Link>
          </div>
        </div>
      </div>

      <div className="footer-main">
        <div className="footer-col footer-about">
          <img src="/logo-transparent.png" alt="Griffin Publication" />
          <p>
            <strong className="footer-tagline">Where words come to life and creativity thrives.</strong>
            End-to-end publishing and author branding since 2021.
          </p>
          <div className="footer-tags">
            <span>Scopus Indexed (Applied)</span>
            <span>Open Access</span>
          </div>
          <ul className="footer-social" aria-label="Social media">
            {socialLinks.map(({ label, key, path }) => (
              <li key={label}>
                {contact[key] ? (
                  <a href={contact[key]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                    <SocialIcon path={path} />
                  </a>
                ) : (
                  <span role="img" aria-label={label} title={label}>
                    <SocialIcon path={path} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul className="footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/book-store">Book Store</Link></li>
            <li><Link href="/e-book">E-Books</Link></li>
            <li><Link href="/gallery">Gallery</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/book-reviews">Book Reviews</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Publish With Us</h4>
          <ul className="footer-links">
            <li><Link href="/publish-book">Publish a Book</Link></li>
            <li><Link href="/publish-chapter">Publish a Chapter</Link></li>
            <li><Link href="/journals">Research Papers / Journals</Link></li>
            <li><Link href="/contact">Inquiries</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            {quickLinks.map(({ label, href, needs }) => (
              <li key={label}>{!needs || contact[needs] ? <Link href={href}>{label}</Link> : <span>{label}</span>}</li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Get in Touch</h4>
          <ul className="footer-contact">
            <li>
              <span className="ic"><MapPin size={16} /></span>
              <span>{contact.address}</span>
            </li>
            <li>
              <span className="ic"><Phone size={16} /></span>
              <span>
                <a href={contact.phoneHref}>{contact.phone}</a>
                <br />
                <a href={contact.whatsappHref()} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              </span>
            </li>
            <li>
              <span className="ic"><Mail size={16} /></span>
              <a href={contact.mailHref}>{contact.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <div>&copy; {new Date().getFullYear()} Griffin Publication. All rights reserved.</div>
          <nav>
            <a href="#" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              Terms of Service <ArrowUpRight size={13} />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
