"use client";

import Link from "next/link";
import PageHero from "../../components/PageHero";
import { useContact, useContent } from "../../context/ContentContext";
import { 
  BookOpen, Award, HeartHandshake, FileText, UserCheck, MailCheck, Sparkles, ArrowRight,
  Check, X, Star, Crown, Sprout, Globe, CheckCircle2, Mail, Phone, MessageSquare, ShieldCheck, Zap
} from "lucide-react";

// Look of each package card, by its place in the list
const PACKAGE_STYLES = [
  { emoji: "🌿", icon: Sprout, color: "#10b981" },
  { emoji: "✨", icon: Sparkles, color: "#2563eb" },
  { emoji: "🌟", icon: Star, color: "#d97706" },
  { emoji: "💫", icon: Crown, color: "#7c3aed" },
  { emoji: "👑", icon: Award, color: "#b8272d" },
];

export default function PublishBook() {
  const contact = useContact();
  const packages = useContent().packages.map((pkg, i) => {
    const style = PACKAGE_STYLES[i % PACKAGE_STYLES.length];
    return { ...pkg, ...style, badge: `${style.emoji} Package ${i + 1}` };
  });
  const guidelines = [
    {
      step: 1,
      title: "Query Form",
      description: "Fill the query form on our website with your book details.",
      icon: FileText,
    },
    {
      step: 2,
      title: "Sample Chapters",
      description: "Send us the best three chapters / poems / episodes of your book.",
      icon: BookOpen,
    },
    {
      step: 3,
      title: "Synopsis",
      description: "Send us a detailed and clear synopsis of your book.",
      icon: FileText,
    },
    {
      step: 4,
      title: "Author Profile",
      description: "Send us your personal details with a brief description of your profile.",
      icon: UserCheck,
    },
  ];

  const whyPublishWithUs = [
    {
      title: "End-to-End Guidance",
      desc: "Complete professional support from manuscript editing and layout to global release and post-launch promotion.",
      icon: ShieldCheck,
      color: "#0284c7"
    },
    {
      title: "Global Reach",
      desc: "Worldwide availability on Amazon, Kindle network, Griffin Books Store, and leading international distribution channels.",
      icon: Globe,
      color: "#16a34a"
    },
    {
      title: "Author Branding Support",
      desc: "Media interviews, video book trailers, talk show appearances, and podcast features to build your personal author brand.",
      icon: Award,
      color: "#9333ea"
    },
    {
      title: "Transparent Pricing",
      desc: "Clear, all-inclusive package pricing with guaranteed deliverables and absolutely no hidden fees.",
      icon: CheckCircle2,
      color: "#e11d48"
    }
  ];

  return (
    <div style={{ backgroundColor: "var(--paper)", minHeight: "100vh", paddingBottom: "80px" }}>
      <PageHero
        eyebrow="Empower your story • Reach the world"
        title="Book Publishing Packages"
        accent="Publishing"
        subtitle="Choose the perfect publishing plan tailored for your book. From professional editing to global distribution and multimedia author branding."
      />

      {/* Main Content Container */}
      <div className="container" style={{ maxWidth: "1200px", margin: "-60px auto 0", padding: "0 20px", position: "relative", zIndex: 3 }}>
        
        {/* Packages Grid */}
        <div id="packages" style={{ marginBottom: "60px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "24px", alignItems: "stretch" }}>
            {packages.map((pkg) => {
              const IconComp = pkg.icon;
              return (
                <div 
                  key={pkg._id}
                  className="tilt spot reveal"
                  style={{
                    flex: "1 1 320px",
                    minWidth: 0,
                    maxWidth: "370px",
                    background: "white",
                    borderRadius: "20px",
                    padding: "32px 26px",
                    border: pkg.popular ? "2px solid #f59e0b" : "1px solid var(--border-color)",
                    boxShadow: pkg.popular 
                      ? "0 20px 25px -5px rgba(245, 158, 11, 0.15), 0 10px 10px -5px rgba(245, 158, 11, 0.04)" 
                      : "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                  }}
                >
                  {pkg.popular && (
                    <div 
                      style={{
                        position: "absolute",
                        top: "-14px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)",
                        color: "white",
                        padding: "4px 16px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: 800,
                        letterSpacing: "0.5px",
                        boxShadow: "0 4px 10px rgba(245, 158, 11, 0.4)"
                      }}
                    >
                      MOST POPULAR
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <span style={{ fontSize: "14px", fontWeight: 700, color: pkg.color, background: `${pkg.color}15`, padding: "4px 12px", borderRadius: "20px" }}>
                      {pkg.badge}
                    </span>
                    <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: `${pkg.color}10`, display: "flex", alignItems: "center", justifyContent: "center", color: pkg.color }}>
                      <IconComp size={22} />
                    </div>
                  </div>

                  <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--ink)", marginBottom: "8px", fontFamily: "var(--font-outfit)" }}>
                    {pkg.name}
                  </h3>

                  <div style={{ marginBottom: "16px" }}>
                    <span style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)" }}>{pkg.price}</span>
                    <span style={{ fontSize: "13px", color: "var(--text-light)", marginLeft: "6px" }}>/ package</span>
                  </div>

                  <p style={{ fontSize: "0.92rem", color: "var(--text-light)", lineHeight: "1.5", marginBottom: "20px", minHeight: "42px" }}>
                    {pkg.description}
                  </p>

                  <hr style={{ border: "none", borderTop: "1px solid #f1f5f9", margin: "0 0 20px 0" }} />

                  {/* Features List */}
                  <div style={{ flexGrow: 1, marginBottom: "20px" }}>
                    {pkg.plusHeader && (
                      <p style={{ fontSize: "12px", fontWeight: 700, color: "var(--primary-color)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "12px" }}>
                        {pkg.plusHeader}
                      </p>
                    )}
                    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                      {pkg.includes.map((feat, idx) => (
                        <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.9rem", color: "var(--text-dark)", lineHeight: "1.4" }}>
                          <Check size={16} style={{ color: "#10b981", flexShrink: 0, marginTop: "2px" }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                      {pkg.excludes.map((ex, idx) => (
                        <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.9rem", color: "#94a3b8", lineHeight: "1.4" }}>
                          <X size={16} style={{ color: "#ef4444", flexShrink: 0, marginTop: "2px" }} />
                          <span style={{ textDecoration: "line-through" }}>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Key Benefit Box */}
                  {pkg.keyBenefit && (
                  <div 
                    style={{
                      background: "var(--paper)",
                      borderRadius: "12px",
                      padding: "14px",
                      borderLeft: `3px solid ${pkg.color}`,
                      marginBottom: "24px"
                    }}
                  >
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-light)", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      Key Benefit
                    </span>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-dark)", lineHeight: "1.4", margin: 0 }}>
                      {pkg.keyBenefit}
                    </p>
                  </div>
                  )}

                  <a 
                    href={contact.whatsappHref(`Hello Griffin Publication, I want to inquire about ${pkg.name} (${pkg.price}).`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: "12px",
                      fontWeight: 700,
                      fontSize: "14px",
                      textAlign: "center",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: pkg.popular ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" : "var(--primary-color)",
                      color: "white",
                      border: "none",
                      textDecoration: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                    }}
                  >
                    <span>Choose Plan</span>
                    <ArrowRight size={16} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Why Publish With Us Section */}
        <div 
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "50px",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 40px" }}>
            <h2 style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)", marginBottom: "10px" }}>
              Why Publish With Us?
            </h2>
            <p style={{ color: "var(--text-light)", fontSize: "1.05rem" }}>
              We empower authors with complete end-to-end publishing support, high transparency, and global exposure.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "25px" }}>
            {whyPublishWithUs.map((item, index) => {
              const IconComp = item.icon;
              return (
                <div 
                  key={index}
                  className="ui-card reveal"
                  style={{
                    background: "var(--paper)",
                    borderRadius: "16px",
                    padding: "28px 22px",
                    border: "1px solid var(--border-color)",
                    transition: "transform 0.3s ease",
                  }}
                >
                  <div 
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "14px",
                      background: `${item.color}15`,
                      color: item.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "18px"
                    }}
                  >
                    <IconComp size={26} />
                  </div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--ink)", marginBottom: "8px" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "0.95rem", color: "var(--text-light)", lineHeight: "1.6", margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submission Guidelines Card */}
        <div 
          id="submission-guidelines"
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "50px",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h2 style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)" }}>
              SUBMISSION GUIDELINES
            </h2>
            <p style={{ color: "var(--text-light)", marginTop: "8px", fontSize: "1.05rem" }}>
              Follow these straightforward steps to submit your manuscript for evaluation
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "25px", marginBottom: "40px" }}>
            {guidelines.map((item) => {
              const IconComp = item.icon;
              return (
                <div 
                  key={item.step}
                  className="ui-card reveal"
                  style={{
                    background: "var(--paper)",
                    borderRadius: "16px",
                    padding: "30px 20px",
                    textAlign: "center",
                    border: "1px solid var(--border-color)",
                    position: "relative",
                  }}
                >
                  <div 
                    style={{
                      position: "absolute",
                      top: "-15px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: "var(--primary-color)",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 10px rgba(223, 31, 55, 0.3)",
                    }}
                  >
                    {item.step}
                  </div>

                  <div style={{ margin: "15px 0 15px", color: "var(--ink)", display: "flex", justifyContent: "center" }}>
                    <IconComp size={32} style={{ color: "var(--primary-color)" }} />
                  </div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--ink)", marginBottom: "10px" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "0.95rem", color: "var(--text-light)", lineHeight: "1.5", margin: 0 }}>
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 7 Days Notice Box */}
          <div 
            style={{
              background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
              border: "1px solid #bfdbfe",
              borderRadius: "14px",
              padding: "20px 25px",
              display: "flex",
              alignItems: "center",
              gap: "15px",
            }}
          >
            <MailCheck size={28} style={{ color: "#2563eb", flexShrink: 0 }} />
            <p style={{ fontSize: "1.05rem", color: "#1e3a8a", fontWeight: 600, margin: 0 }}>
              If we find your script eligible to publish, we will email you within 7 days.
            </p>
          </div>
        </div>

        {/* Contact Us & Closing CTA Card */}
        <div className="soft-cta reveal reveal-zoom">
          <HeartHandshake size={46} style={{ color: "var(--primary-color)", marginBottom: "14px" }} />
          <h2>
            Contact Us <em style={{ color: "var(--primary-color)" }}>Today!</em>
          </h2>
          <p>Let your words travel the world. Get in touch with our publishing experts.</p>
          <div className="actions" style={{ marginBottom: "26px" }}>
            <a href={contact.mailHref} className="chip-link">
              <Mail size={18} style={{ color: "var(--primary-color)" }} />
              <span>{contact.email}</span>
            </a>
            <a
              href={contact.whatsappHref("Hello Griffin Publication, I want to inquire about publishing my book.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-lg"
              style={{ background: "#22b45a", color: "#fff", boxShadow: "0 10px 24px -10px rgba(34, 180, 90, 0.6)" }}
            >
              <MessageSquare size={18} />
              <span>WhatsApp: {contact.phone}</span>
            </a>
          </div>
          <p style={{ fontSize: "13px", letterSpacing: "1.5px", textTransform: "uppercase", fontWeight: 600, color: "var(--accent-color)", margin: 0 }}>
            Trust us and we will respect your trust
          </p>
        </div>

      </div>
    </div>
  );
}

