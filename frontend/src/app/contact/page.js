"use client";

import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { useContact, useContent } from "../../context/ContentContext";
import { Mail, Phone, MapPin, Send, HelpCircle, Loader2 } from "lucide-react";
import PageHero from "../../components/PageHero";

// Listed after the packages
const otherInterests = [
  "Traditional Publishing Pitch",
  "Editing / Ghostwriting",
  "Writing Workshops",
  "General Inquiry",
];

export default function Contact() {
  const { submitContactForm } = useApp();
  const contact = useContact();
  const { packages } = useContent();
  const interests = [...packages.map((pkg) => `${pkg.name} – ${pkg.price}`), ...otherInterests];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!name || !email || !phone || !subject || !message) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    const res = await submitContactForm(name, email, phone, subject, message);
    setLoading(false);

    if (res.success) {
      setSuccess("Your message was sent successfully! We will get back to you shortly.");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } else {
      setError(res.error || "Failed to send message.");
    }
  };

  return (
    <>
      <PageHero
        eyebrow="We're here to help"
        title="Let’s Bring Your Book to Life"
        accent="Book to Life"
        subtitle="Not sure which package fits your goals? Reach out on WhatsApp or send us a message—we’ll help you choose the right path."
      />
    <div className="container">

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "50px" }}>
        {/* Contact Details */}
        <div>
          <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "25px" }}>Direct Contact &amp; Consultation</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "15px" }}>
              <div style={{ width: "48px", height: "48px", background: "rgba(223, 31, 55, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
                <MapPin size={20} />
              </div>
              <div>
                <h4 style={{ fontWeight: "bold", fontSize: "16px" }}>Office Address</h4>
                <p style={{ color: "var(--text-light)", marginTop: "4px", fontSize: "14px" }}>
                  {contact.address}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: "15px" }}>
              <div style={{ width: "48px", height: "48px", background: "rgba(223, 31, 55, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
                <Phone size={20} />
              </div>
              <div>
                <h4 style={{ fontWeight: "bold", fontSize: "16px" }}>WhatsApp / Phone</h4>
                <p style={{ color: "var(--text-light)", marginTop: "4px", fontSize: "14px" }}>
                  <a href={contact.phoneHref}>{contact.phone}</a>
                  <br />
                  <a href={contact.whatsappHref()} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary-color)", fontWeight: 600 }}>
                    Chat on WhatsApp
                  </a>
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: "15px" }}>
              <div style={{ width: "48px", height: "48px", background: "rgba(223, 31, 55, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
                <Mail size={20} />
              </div>
              <div>
                <h4 style={{ fontWeight: "bold", fontSize: "16px" }}>Email</h4>
                <p style={{ color: "var(--text-light)", marginTop: "4px", fontSize: "14px" }}>
                  <a href={contact.mailHref}>{contact.email}</a>
                </p>
              </div>
            </div>
          </div>

          {/* Location Map Placeholder Card */}
          <div 
            className="card-glass" 
            style={{ 
              marginTop: "40px", 
              padding: "20px", 
              background: "linear-gradient(150deg, var(--accent-soft), #fff 70%)", 
              color: "var(--ink)", 
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px"
            }}
          >
            <HelpCircle size={28} style={{ color: "var(--primary-color)" }} />
            <h4 style={{ fontWeight: "bold" }}>Visiting Greater Noida Campus?</h4>
            <p style={{ fontSize: "13px", color: "var(--text-light)" }}>
              {contact.officeHours}
            </p>
          </div>
        </div>

        {/* Contact Form Card */}
        <div className="card-glass" style={{ background: "white" }}>
          <h3 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "20px" }}>Send Us a Message</h3>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-name">Full Name</label>
              <input
                id="contact-name"
                type="text"
                className="form-control"
                placeholder="Dr. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-email">Email Address</label>
              <input
                id="contact-email"
                type="email"
                className="form-control"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-phone">Phone / WhatsApp Number</label>
              <input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                className="form-control"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-subject">I am interested in</label>
              <select
                id="contact-subject"
                className="form-control"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              >
                <option value="" disabled>Select an option</option>
                {interests.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: "25px" }}>
              <label className="form-label" htmlFor="contact-message">Tell us about your book / message</label>
              <textarea
                id="contact-message"
                rows="5"
                className="form-control"
                placeholder="Genre, word count, your goals, or any question..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px", display: "flex", gap: "8px", justifyContent: "center" }}
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={16} /> Book Free Publishing Consultation</>}
            </button>
          </form>
        </div>
      </div>
    </div>
    </>
  );
}
