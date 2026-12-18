"use client";

import Link from "next/link";
import PageHero from "../../components/PageHero";
import { aboutTitle, aboutTagline, aboutParagraphs, whyChoose, closingLine, signOff } from "../../data/about";
import { 
  BookOpen, Award, Sparkles, ArrowRight, ShieldCheck, Users, 
  Star, Phone, Mail, Heart, GraduationCap, Handshake, Building2 
} from "lucide-react";
import { useContact, useContent } from "../../context/ContentContext";

export default function AboutUs() {
  const { team: teamMembers } = useContent();
  const contact = useContact();

  const partners = [
    {
      name: "Motivational Strips",
      type: "World's Largest Writing Forum",
      desc: "Strategic partner in international author felicitation & global poetry anthologies.",
    },
    {
      name: "Gujarat Sahitya Academy",
      type: "Government Literary Academy",
      desc: "Joint partner for Independence Day literary honours and cultural research initiatives.",
    },
    {
      name: "The Global i News",
      type: "Broadcasting & Media Platform",
      desc: "Media broadcasting partner delivering sharp insights on key international affairs.",
    },
    {
      name: "Union Hispanomundial de Escritores",
      type: "Peru Writers Union",
      desc: "International literary exchange partner celebrating world poetry and literary acumen.",
    },
    {
      name: "Suryadatta Group of Institutes",
      type: "Pune Research Institute",
      desc: "Academic partner for skill development training & community missionary services.",
    },
    {
      name: "Foxpro Media",
      type: "Global Publishing Partner",
      desc: "Promoting author excellence and international award platforms.",
    },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div style={{ backgroundColor: "var(--paper)", minHeight: "100vh", paddingBottom: "80px" }}>
      <PageHero
        eyebrow="Excellence in Publishing"
        title="About Griffin Publication"
        accent="Griffin"
        subtitle="Dedicated to promoting research, literature, and academic innovation worldwide."
      />

      {/* Main Content Container */}
      <div className="container" style={{ maxWidth: "1050px", margin: "-40px auto 0", padding: "0 20px", position: "relative", zIndex: 3 }}>
        
        {/* Quick Navigation Sub-Tabs */}
        <div 
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "15px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
            marginBottom: "30px",
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
            border: "1px solid var(--border-color)",
          }}
        >
          <button onClick={() => scrollToSection("who-we-are")} className="btn-animate" style={{ padding: "8px 20px", borderRadius: "20px", border: "1px solid var(--border-strong)", background: "var(--paper)", color: "var(--ink)", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>Who We Are</button>
          <button onClick={() => scrollToSection("about-founder")} className="btn-animate" style={{ padding: "8px 20px", borderRadius: "20px", border: "1px solid var(--border-strong)", background: "var(--paper)", color: "var(--ink)", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>About Founder</button>
          <button onClick={() => scrollToSection("our-team")} className="btn-animate" style={{ padding: "8px 20px", borderRadius: "20px", border: "1px solid var(--border-strong)", background: "var(--paper)", color: "var(--ink)", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>Meet Our Team</button>
          <button onClick={() => scrollToSection("our-partners")} className="btn-animate" style={{ padding: "8px 20px", borderRadius: "20px", border: "1px solid var(--primary-color)", background: "var(--primary-color)", color: "white", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>Our Partners</button>
        </div>

        {/* Who We Are Card */}
        <div 
          id="who-we-are"
          className="card-hover-effect animate-fade-in"
          style={{
            scrollMarginTop: "100px",
            background: "white",
            borderRadius: "16px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "40px",
            border: "1px solid var(--border-color)",
          }}
        >
          <span className="eyebrow">Who we are</span>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)", marginBottom: "6px" }}>
            Griffin Publication &ndash; <em style={{ color: "var(--primary-color)", fontWeight: 600 }}>{aboutTitle}</em>
          </h2>
          <p className="about-tagline" style={{ marginBottom: "24px" }}>{aboutTagline}</p>
          {aboutParagraphs.map((t) => (
            <p key={t} style={{ fontSize: "1.1rem", color: "var(--text-dark)", lineHeight: "1.8", marginBottom: "18px" }}>
              {t}
            </p>
          ))}

          <h3 style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--ink)", fontFamily: "var(--font-outfit)", marginTop: "40px" }}>
            Why Choose Griffin Publication?
          </h3>
          <div className="why-choose-grid">
            {whyChoose.map((w, i) => {
              const Icon = w.icon;
              return (
                <div className="why-choose-card spot reveal" style={{ "--d": `${(i % 3) * 0.08}s` }} key={w.title}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ic"><Icon size={22} /></span>
                  <h4>{w.title}</h4>
                  <p>{w.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="closing-line">
            <strong>{closingLine}</strong>
            <span>{signOff}</span>
          </div>
        </div>

        {/* About Founder Card */}
        <div 
          id="about-founder"
          className="card-hover-effect animate-fade-in"
          style={{
            scrollMarginTop: "100px",
            background: "white",
            borderRadius: "16px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "40px",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "35px" }}>
            {/* Founder Header Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "35px", alignItems: "center" }}>
              <div>
                <div 
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 16px",
                    background: "rgba(223, 31, 55, 0.1)",
                    borderRadius: "30px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "var(--primary-color)",
                    marginBottom: "15px",
                  }}
                >
                  <Star size={16} />
                  <span>FOUNDER & DIRECTOR</span>
                </div>
                <h2 style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)", lineHeight: "1.2", marginBottom: "8px" }}>
                  Mousumi Kalita Sachdeva
                </h2>
                <p style={{ fontSize: "1.1rem", color: "var(--primary-color)", fontWeight: "700", marginBottom: "20px" }}>
                  Founder-Director of GRIFFIN Publication, India | Chief Editor of &lsquo;The Globali News&rsquo;
                </p>
                
                <div style={{ display: "flex", flexWrap: "wrap", gap: "15px", marginBottom: "20px" }}>
                  <a 
                    href={contact.phoneHref} 
                    className="btn btn-outline btn-animate"
                    style={{ fontSize: "14px", padding: "8px 18px", borderRadius: "25px", display: "inline-flex", alignItems: "center", gap: "8px", borderColor: "var(--border-strong)" }}
                  >
                    <Phone size={16} style={{ color: "var(--primary-color)" }} />
                    <span>{contact.phone}</span>
                  </a>
                  <a 
                    href={contact.mailHref} 
                    className="btn btn-outline btn-animate"
                    style={{ fontSize: "14px", padding: "8px 18px", borderRadius: "25px", display: "inline-flex", alignItems: "center", gap: "8px", borderColor: "var(--border-strong)" }}
                  >
                    <Mail size={16} style={{ color: "#2563eb" }} />
                    <span>{contact.email}</span>
                  </a>
                </div>
              </div>

              <div style={{ textAlign: "center" }}>
                <div 
                  style={{
                    position: "relative",
                    width: "280px",
                    height: "320px",
                    margin: "0 auto",
                    borderRadius: "20px",
                    overflow: "hidden",
                    boxShadow: "0 20px 30px rgba(15, 23, 42, 0.15)",
                    border: "5px solid white",
                    background: "var(--paper-2)",
                  }}
                >
                  <img 
                    src="/team/mousumi-sachdeva-founder.webp" 
                    alt="Mousumi Kalita Sachdeva - Founder Director"
                    className="img-hover-zoom"
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
                  />
                </div>
              </div>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "10px 0" }} />

            {/* Detailed Bio Paragraphs */}
            <div style={{ color: "var(--text-dark)", fontSize: "1.05rem", lineHeight: "1.85", display: "flex", flexDirection: "column", gap: "20px" }}>
              <p>
                Mousumi Kalita Sachdeva is the Founder-Director of GRIFFIN publication, India. She is the Chief editor of &lsquo;The Globali News&rsquo;, a premier news and broadcasting platform that delivers sharp insights and fosters meaningful discussions on key national & international affairs. She is the author of eight books, a contributing author to more than 30 International Anthologies, and an internationally acclaimed poet. She is an Author Coach, Skill Development Trainer, Counsellor, Columnist at leading newspapers, a Foreign Affairs Expert, Television Spokesperson, internationally published poet, motivational speaker, and content writer. She is a ghostwriter too and has contributed richly to writing many books for prominent personalities. She is a published poet in international magazines and journals in the USA, Tokyo, Philippines, Peru, Spain, Bangladesh, etc. She is popular for her Japanese forms of poetry, and her work has been published in the Anthology &lsquo;World Gogyoshi&rsquo; in Tokyo. She is a revolutionary writer who voices the rights of the people and projects the truth of society through her literary works.
              </p>

              <div className="card-hover-effect" style={{ background: "var(--paper)", padding: "25px", borderRadius: "14px", borderLeft: "5px solid var(--primary-color)" }}>
                <h4 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--ink)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Award size={20} style={{ color: "var(--primary-color)" }} />
                  Accolades & International Recognition
                </h4>
                <p style={{ margin: 0, fontSize: "1rem", lineHeight: "1.8", color: "var(--text-light)" }}>
                  Having been two times awarded by Gujarat Sahitya Academy in collaboration with the World&rsquo;s largest Writing Forum Motivational Strips on the 74th as well as 75th Independence Day of India, Author Mousumi has also been honoured with the prestigious &lsquo;Suryagaurav Rashtriya Puraskar 2020&rsquo; by Suryadatta Group of Institutes, Pune for her &lsquo;Valuable contribution in the field of Global Literary Acumen, Skill Development Training & Missionary Services for the Community&rsquo;. She has recently been honoured with the most prestigious World Literary Award by Union Hispanomundial de Escritorio- Peru in fond memory of Cesar Abraham Vallejo (1892-1938), Peruvian poet, writer, and the greatest exponent of letters in Peru. She was awarded as one of India&rsquo;s most inspirational writers in 2018 by The Indian Awaz.
                </p>
              </div>

              <p>
                Mousumi has been recently honoured with India&rsquo;s Prime Women Icon Award, 2023 by Foxpro. She was honoured with the LOSD Excellence Awards 2023 as a Women Icon at Lord&rsquo;s Cricket Ground, London, United Kingdom in December 2023. She has been chosen among the World&rsquo;s 24 prominent personalities in 2024. She has been featured in a reputed Coffee Table Magazine of London and was honoured at Oxford University, England, and London Houses of Parliament, on 24 March 2024.
              </p>

              <p style={{ fontStyle: "italic", color: "var(--text-light)", background: "#fff", padding: "12px 18px", borderRadius: "8px", border: "1px dashed var(--border-strong)" }}>
                Her achievements and interviews are published in many National and International Magazines, Newspapers and broadcast on various Television Channels.
              </p>

              <div className="card-hover-effect" style={{ background: "#f0fdf4", padding: "25px", borderRadius: "14px", borderLeft: "5px solid #16a34a" }}>
                <h4 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#065f46", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Heart size={20} style={{ color: "#16a34a" }} />
                  Youth & Women Empowerment and Social Mission
                </h4>
                <p style={{ margin: "0 0 15px 0", fontSize: "1rem", lineHeight: "1.8", color: "#166534" }}>
                  Mousumi is working toward uplifting youth, women Empowerment and promoting the importance of Language and Literature spreading across the schools, conducting workshops for students on Future Skills and Entrepreneurial Mindset, and publishing books for free to encourage budding authors. With fervour and determination, she tirelessly conducts workshops across schools, igniting the passion for linguistic expression among students. But her efforts don&apos;t stop there; she goes above and beyond by distributing books for free, nurturing the talents of budding authors and poets. Mousumi&apos;s passion knows no bounds as she continues to inspire and empower the next generation of writers, leaving an indelible mark on the landscape of Language and Literature.
                </p>
                <p style={{ margin: 0, fontSize: "1rem", lineHeight: "1.8", color: "#166534" }}>
                  Mousumi works for the welfare of Cancer patients and caretakers through the benefits of her books, in collaboration with the late Dr. Nilakanta Siva, an ISRO scientist and author dedicated to the cancer warriors/survivors, doctors, nurses, and all the caretakers involved. Dr. Siva lost his life a few months back, and Author Mousumi holds the entire responsibility for this service.
                </p>
                <div style={{ marginTop: "15px", paddingTop: "12px", borderTop: "1px dashed #bbf7d0" }}>
                  <span style={{ fontWeight: 700, color: "#065f46", fontSize: "14px", display: "block", marginBottom: "6px" }}>Books Dedicated to Healthcare Warriors:</span>
                  <span style={{ fontSize: "14px", color: "#15803d", fontStyle: "italic" }}>
                    &bull; No One Fights Alone Vol I & II &nbsp;|&nbsp; &bull; The Agony and Ecstasy of Caregivers &nbsp;|&nbsp; &bull; Ostomy Management & Stoma Care &nbsp;|&nbsp; &bull; Doctors, No Less than God: Those Hands that Heal
                  </span>
                </div>
              </div>

              <div className="card-hover-effect" style={{ background: "var(--paper)", padding: "20px 25px", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--ink)", marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <GraduationCap size={18} style={{ color: "#2563eb" }} />
                  Academic Excellence & Education
                </h4>
                <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--text-light)", lineHeight: "1.7" }}>
                  She has done her Masters in English, Psychology, Mass Communication & Journalism, B.Ed, IT, CISELT, and is presently specializing in Organizational and Industrial Psychology. She has been training and teaching in many institutions in various parts of India and has established herself as a writer contributing to many Newspapers, Media Portals, Magazines, and Anthologies. Life is travel for Mousumi, filled with teaching, training, social service, and attending and delivering training workshops at various universities, colleges, and organizations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Our Team Card */}
        <div 
          id="our-team"
          className="card-hover-effect animate-fade-in"
          style={{
            scrollMarginTop: "100px",
            background: "white",
            borderRadius: "16px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "40px",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <div 
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 16px",
                background: "rgba(223, 31, 55, 0.1)",
                borderRadius: "30px",
                fontSize: "14px",
                fontWeight: "600",
                color: "var(--primary-color)",
                marginBottom: "12px",
              }}
            >
              <Users size={16} />
              <span>LEADERSHIP & EDITORIAL BOARD</span>
            </div>
            <h2 style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)" }}>
              Meet Our Team
            </h2>
            <p style={{ color: "var(--text-light)", marginTop: "8px", fontSize: "1.05rem", maxWidth: "600px", margin: "8px auto 0" }}>
              Our dedicated team of advisors, editors, and communication leaders guiding Griffin Publication.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "30px" }}>
            {teamMembers.map((member, idx) => (
              <div 
                key={member._id}
                className="card-hover-effect tilt spot reveal"
                style={{
                  background: "var(--paper)",
                  borderRadius: "16px",
                  padding: "35px 24px",
                  textAlign: "center",
                  border: "1px solid var(--border-color)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                }}
              >
                <div 
                  style={{
                    width: "110px",
                    height: "110px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    margin: "0 auto 20px",
                    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.15)",
                    border: "4px solid white",
                    background: "linear-gradient(135deg, var(--primary-soft) 0%, var(--accent-soft) 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {member.image ? (
                    <img 
                      src={member.image} 
                      alt={member.name}
                      className="img-hover-zoom"
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                    />
                  ) : (
                    <span style={{ color: "var(--primary-color)", fontSize: "26px", fontWeight: "700" }}>{member.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                  )}
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--ink)", marginBottom: "6px" }}>
                  {member.name}
                </h3>
                <span style={{ fontSize: "14px", color: "var(--primary-color)", fontWeight: "700", display: "block", marginBottom: "14px" }}>
                  {member.role}
                </span>
                <p style={{ fontSize: "0.92rem", color: "var(--text-light)", lineHeight: "1.6", margin: 0 }}>
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Our Partners Card */}
        <div 
          id="our-partners"
          className="card-hover-effect animate-fade-in"
          style={{
            scrollMarginTop: "100px",
            background: "white",
            borderRadius: "16px",
            padding: "50px 40px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
            marginBottom: "40px",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "35px" }}>
            <div 
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 16px",
                background: "rgba(37, 99, 235, 0.1)",
                borderRadius: "30px",
                fontSize: "14px",
                fontWeight: "600",
                color: "#2563eb",
                marginBottom: "12px",
              }}
            >
              <Handshake size={16} />
              <span>GLOBAL COLLABORATIONS</span>
            </div>
            <h2 style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--ink)", fontFamily: "var(--font-outfit)" }}>
              Our Partners & Collaborators
            </h2>
            <p style={{ color: "var(--text-light)", marginTop: "8px", fontSize: "1.05rem", maxWidth: "650px", margin: "8px auto 0" }}>
              Proudly associated with esteemed international literary forums, academic institutions, and broadcasting networks.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
            {partners.map((partner, idx) => (
              <div 
                key={idx}
                className="card-hover-effect tilt spot reveal"
                style={{
                  background: "var(--paper)",
                  borderRadius: "14px",
                  padding: "24px",
                  border: "1px solid var(--border-color)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <Building2 size={24} style={{ color: "var(--primary-color)" }} />
                  <div>
                    <h4 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--ink)", margin: 0 }}>
                      {partner.name}
                    </h4>
                    <span style={{ fontSize: "12px", color: "var(--primary-color)", fontWeight: "600", display: "block" }}>
                      {partner.type}
                    </span>
                  </div>
                </div>
                <p style={{ fontSize: "0.92rem", color: "var(--text-light)", lineHeight: "1.6", margin: 0 }}>
                  {partner.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to action card */}
        <div className="soft-cta reveal reveal-zoom">
          <h2>
            Ready to <em style={{ color: "var(--primary-color)" }}>Publish</em> Your Work?
          </h2>
          <p>Explore our publishing guidelines and submit your book proposal today.</p>
          <div className="actions">
            <Link href="/publish-book" className="btn btn-primary btn-lg">
              Publish Book <ArrowRight size={18} />
            </Link>
            <Link href="/contact" className="btn btn-outline btn-lg">
              Contact Us
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
