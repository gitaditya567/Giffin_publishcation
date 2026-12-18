"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BookOpen, ShieldCheck, Zap, Award, TrendingUp, Inbox, ClipboardCheck, Settings,
  Truck, Megaphone, Check, Plus, Quote, Globe2, Heart, Library,
  Sparkles, BadgeCheck, MessageCircle, ChevronDown, Target, Telescope, PenTool, Users,
} from "lucide-react";
import BlogCard from "../components/BlogCard";
import SectionDivider from "../components/SectionDivider";
import ReviewCard from "../components/ReviewCard";
import { useContent } from "../context/ContentContext";
import { aboutTagline, whyChoose } from "../data/about";

const SLIDE_MS = 8000;

const slides = [
  {
    kicker: "GRIFFIN PUBLICATION",
    pre: "Elevate Your Words.",
    breakLine: true,
    accent: "Inspire the World.",
    byline: "With Griffin Publication",
    lead: "Your Trusted Global Publishing Partner",
    subtitle: "Supporting authors, poets, researchers and institutions with ethical, transparent and timely publishing solutions.",
    buttonText: "Submit Manuscript",
    link: "/publish-book",
  },
];

// "Who we are" on the homepage. The About page keeps its own text (data/about.js).
// Only the first paragraph shows until "Read more" is pressed.
const welcomeParagraphs = [
  "Welcome to Griffin Publication, where creative ambition meets global distribution. It is a creative haven brought to life by the visionary minds of Griffin Publication. We believe in nurturing the imaginations of aspiring authors of all ages, igniting their passion for creative writing and guiding them on the fascinating journey of authoring their own books.",
  "At Griffin, we provide a platform that not only teaches the art of writing but also empowers young authors to publish their literary works. We believe that every author has a unique voice waiting to be heard, and we are dedicated to amplifying that voice through the publishing process.",
  "In our safe and supportive environment, we cultivate a love for storytelling and encourage people to explore their creativity without limitations. We believe in empowering budding writers to realize the true potential of their writing by showing them how it can become a viable source of income.",
  "We strive to instill an entrepreneurial spirit in young minds, teaching them the value of their work and equipping them with the knowledge to navigate the professional side of the writing industry. Furthermore, as a part of Griffin family, you gain exclusive access to a world of literary wonders.",
];

// The three covers in the hero. The "Recently published books" strip comes from the admin panel (Home: recent books).
const heroBooks = [
  { title: "Food Value Chain and Traceability", author: "Dr. Clara Higgins", bgColor: "#1e293b", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400" },
  { title: "Protected Cultivation & Agriculture", author: "Dr. Chandra Singh Ahlawat", bgColor: "#7f1d1d", img: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=400" },
  { title: "Multidisciplinary Research (Vol - 3)", author: "Dr. MS Dayanandaswamy", bgColor: "#b8272d", img: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400" },
  { title: "A Text Book of Plant Breeding", author: "Dr. U. K. Sharma", bgColor: "#1c4532", img: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=400" },
  { title: "Advance Vegetables Crops", author: "Prof. Robert Jenkins", bgColor: "#134e5e", img: "https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&q=80&w=400" },
  { title: "Modern Academic Writing & Ethics", author: "Prof. Clara Higgins", bgColor: "#1e3a8a", img: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400" },
  { title: "Sustainable Green Energy Frontiers", author: "Engr. Sarah Connor", bgColor: "#0f766e", img: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=400" },
];

const services = [
  {
    title: "Book Publishing",
    img: "/service_book_pub.webp",
    href: "/publish-book",
    desc: "We publish academic and professional books across multiple disciplines, supporting authors throughout the publishing lifecycle. Our book publishing services include ISBN allotment, professional editing, formatting, cover page design and print as well as digital publication. Each title is prepared according to academic standards and distributed globally to ensure wider readership and long-term scholarly value.",
  },
  {
    title: "Chapter Publishing",
    img: "/service_chapter_pub.webp",
    href: "/publish-chapter",
    desc: "Our chapter publishing service is ideal for researchers contributing to edited volumes. We provide structured editorial support, ISBN/DOI allocation (where applicable), acceptance letters and publication certificates. Each chapter is carefully formatted and published to maintain consistency, academic quality and proper author recognition.",
  },
  {
    title: "Conference Proceedings",
    img: "/service_conference_pub.webp",
    href: "/contact",
    desc: "We publish conference proceedings for national and international seminars, conferences and symposia. Our services include ISBN allotment, editorial support, formatting and e-proceedings publication. Conference papers are compiled into professionally designed volumes to ensure proper documentation, academic recognition and long-term accessibility.",
  },
  {
    title: "Journal Publishing",
    img: "/service_journal_pub.webp",
    href: "/journals",
    desc: "We support institutions, editors and research groups in launching and managing academic journals. Our services include editorial workflow guidance, ISSN assistance, manuscript handling support and publication management. We focus on maintaining ethical standards, regular publication schedules and academic credibility.",
  },
];

const serviceExtras = {
  "Book Publishing": { tagline: "Monographs, textbooks & edited books", points: ["ISBN allotment", "Professional editing", "Cover page design", "Print & digital editions"] },
  "Chapter Publishing": { tagline: "Contribute to edited volumes", points: ["ISBN / DOI allocation", "Acceptance letter", "Publication certificate", "Editorial support"] },
  "Conference Proceedings": { tagline: "Seminars, conferences & symposia", points: ["ISBN allotment", "Editorial support", "Professional formatting", "E-proceedings"] },
  "Journal Publishing": { tagline: "Launch & manage academic journals", points: ["Editorial workflow", "ISSN assistance", "Manuscript handling", "Publication management"] },
};

const SERVICE_MS = 7000;

function ServicesShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % services.length), SERVICE_MS);
    return () => clearTimeout(t);
  }, [active, paused]);

  const s = services[active];
  const extra = serviceExtras[s.title];

  return (
    <div
      className="svc"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ "--svc-ms": `${SERVICE_MS}ms` }}
    >
      <div className="svc-tabs" role="tablist" aria-label="Publishing services">
        {services.map((item, i) => (
          <button
            key={item.title}
            role="tab"
            aria-selected={i === active}
            className={`svc-tab ${i === active ? "active" : ""} ${paused ? "paused" : ""}`}
            onClick={() => setActive(i)}
          >
            <span className="svc-tab-num">0{i + 1}</span>
            <span className="svc-tab-thumb">
              <img src={item.img} alt="" />
            </span>
            <span className="svc-tab-text">
              <strong>{item.title}</strong>
              <span>{serviceExtras[item.title].tagline}</span>
            </span>
            <ArrowRight size={18} className="svc-tab-arrow" />
            <span className="svc-tab-progress" key={`${i}-${active}`} />
          </button>
        ))}
      </div>

      <article className="svc-panel" key={active}>
        <div className="svc-media">
          <span className="svc-media-num">0{active + 1}</span>
          <img src={s.img} alt={s.title} loading="lazy" decoding="async" />
        </div>
        <div className="svc-body">
          <span className="eyebrow">{extra.tagline}</span>
          <h3>{s.title}</h3>
          <p>{s.desc}</p>
          <ul className="svc-points">
            {extra.points.map((pt, i) => (
              <li key={pt} style={{ "--i": i }}>
                <Check size={14} strokeWidth={3} /> {pt}
              </li>
            ))}
          </ul>
          <div className="svc-actions">
            <Link href={s.href} className="btn btn-primary">
              Learn more <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Get a quote
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

const processSteps = [
  { title: "Consultation", icon: TrendingUp, desc: "We start with an initial consultation to understand your manuscript, subject area and publication goals. Our team advises on the most suitable publishing route book, chapter, conference proceedings and journal along with timelines, documentation and academic requirements." },
  { title: "Submission", icon: Inbox, desc: "Authors submit manuscripts in Word format through a secure channel. We ensure confidentiality and provide clear submission guidelines to avoid delays. At this stage, basic checks are performed to confirm completeness and scope alignment." },
  { title: "Evaluation", icon: ClipboardCheck, desc: "Each manuscript undergoes an editorial evaluation for academic relevance, structure and originality. For edited volumes and scholarly works, peer review support is arranged where applicable to maintain academic quality and consistency." },
  { title: "Production", icon: Settings, desc: "After approval, the manuscript enters production. This includes professional editing, formatting as per academic standards and cover page design. Our production team ensures accuracy, readability and a polished final output." },
  { title: "Distribution", icon: Truck, desc: "Published works are made available in print and digital formats. We ensure global distribution through major online platforms and academic channels, enabling wider access for researchers, institutions and libraries." },
  { title: "Marketing & Visibility", icon: Megaphone, desc: "We support basic academic marketing through catalog listings, platform indexing and online visibility. This helps improve discoverability among scholars while maintaining ethical, non-promotional academic standards." },
];

const purpose = [
  {
    key: "mission",
    tag: "Our Mission",
    title: "Our Mission",
    icon: Target,
    img: "/mission_illustration.webp",
    lead:
      "At Griffin Publication, our mission is to provide reliable, ethical and affordable publishing solutions to authors, poets, scholars, researchers and institutions across diverse genres and disciplines.",
    rest:
      "We strive to simplify the publishing journey through transparent processes, dedicated editorial support and global distribution opportunities, while ensuring that every published work upholds high standards of quality, originality, editorial excellence and publishing integrity. Through our comprehensive publishing services, we aim to empower creative and intellectual voices, enhance the visibility and credibility of published works, and create a lasting impact for authors and contributors across the world.",
    pillars: [
      [ShieldCheck, "Ethical & affordable"],
      [PenTool, "Editorial excellence"],
      [Globe2, "Global distribution"],
    ],
  },
  {
    key: "vision",
    tag: "Our Vision",
    title: "Our Vision",
    icon: Telescope,
    img: "/vision_illustration.webp",
    lead:
      "At Griffin Publication, our vision is to become a trusted and recognised global publishing platform that brings together diverse literary voices, creative minds, scholars, researchers and institutions across genres and disciplines.",
    rest:
      "We aspire to build an inclusive and dynamic publishing ecosystem where authors from different backgrounds can share their stories, express ideas, contribute to knowledge and innovation, and gain international recognition and visibility. Guided by the principles of quality, integrity, transparency and author-centric values, we aim to nurture a thriving global author community, encourage literary and intellectual expression, and make meaningful contributions to the world of literature, publishing and knowledge dissemination.",
    pillars: [
      [Users, "Inclusive ecosystem"],
      [Award, "International recognition"],
      [Heart, "Author-centric values"],
    ],
  },
];

const promises = [
  { title: "Ethical Standards", icon: ShieldCheck, desc: "Strict adherence to COPE publishing guidelines. Double-blind peer-review workflow ensures high academic integrity." },
  { title: "High Impact", icon: Award, desc: "Global indexing (Google Scholar, Crossref DOIs) makes your work searchable and citeable by researchers worldwide." },
  { title: "Timely Publication", icon: Zap, desc: "Fast-track processing routes without compromising peer review quality. Keep your research ahead of schedule." },
];

const journeyPoints = [
  [BookOpen, "Publish books across fiction, non-fiction, poetry and multiple literary genres."],
  [ClipboardCheck, "Submit manuscripts for professional editorial assessment."],
  [Library, "Explore academic and research publishing opportunities."],
  [MessageCircle, "Benefit from transparent publishing processes and timely communication."],
  [Globe2, "Expand your work's visibility and reach across international markets."],
];

const tickerWords = [
  "ISBN Allotment", "DOI Registration", "Peer Review", "Professional Editing", "Cover Design",
  "Print & E-Book", "Global Distribution", "Conference Proceedings", "Edited Volumes", "Open Access Journals",
];

/* Counts up once the element scrolls into view */
function useCountUp(target, duration = 1800) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(Math.round(target * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return [ref, value];
}

function Stat({ icon: Icon, target, format, suffix, label, desc, delay }) {
  const [ref, value] = useCountUp(target);
  return (
    <div className="stat reveal" style={{ "--d": delay }} ref={ref}>
      <div className="ic"><Icon size={20} /></div>
      <div className="stat-num">
        {format ? format(value) : value}
        <sup>{suffix}</sup>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-desc">{desc}</div>
    </div>
  );
}

function BookCover({ book, className = "", style }) {
  const series = book.series ?? "Academic Textbook Series";
  return (
    <div className={`book3d ${className}`} style={{ backgroundColor: book.bgColor, ...style }}>
      {series && <div className="series">{series}</div>}
      <h4>{book.title}</h4>
      <div className="cover-img">
        <img src={book.img} alt="" loading="lazy" />
      </div>
      <div className="meta">
        <span>{book.author}</span>
        <b>GRIFFIN</b>
      </div>
    </div>
  );
}

/* Hero centre book: opens in 3D on hover / tap, pages keep turning while open */
function OpenableBook({ book, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  // A one-time "peek" so visitors discover the book can open
  useEffect(() => {
    const t1 = setTimeout(() => !hovering.current && setOpen(true), 2200);
    const t2 = setTimeout(() => !hovering.current && setOpen(false), 5200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className={`ob ${open ? "open" : ""}`}
      onMouseEnter={() => {
        hovering.current = true;
        setOpen(true);
      }}
      onMouseLeave={() => {
        hovering.current = false;
        setOpen(false);
      }}
      onClick={() => setOpen((o) => !o)}
    >
      <div className="ob-inner">
        <div className="ob-back" style={{ backgroundColor: book.bgColor }} />

        {/* Right-hand title page */}
        <div className="ob-page ob-title">
          <span className="ob-press">Griffin Publication</span>
          <span className="ob-rule" />
          <strong>{book.title}</strong>
          <em>edited by</em>
          <span className="ob-author">{book.author}</span>
          <span className="ob-orn">&#10087;</span>
          <span className="ob-series">Academic Textbook Series</span>
        </div>

        {/* Leaves that flip over after the cover */}
        <div className="ob-page ob-leaf l1" />
        <div className="ob-page ob-leaf l2" />
        <div className="ob-page ob-leaf l3" />
        <div className="ob-page ob-leaf ob-turn" />

        {/* Front cover: outside + inside (endpaper) */}
        <div className="ob-cover">
          <div className="ob-face ob-front book3d" style={{ backgroundColor: book.bgColor }}>
            <div className="series">Academic Textbook Series</div>
            <h4>{book.title}</h4>
            <div className="cover-img">
              <img src={book.img} alt="" />
            </div>
            <div className="meta">
              <span>{book.author}</span>
              <b>GRIFFIN</b>
            </div>
          </div>
          <div className="ob-face ob-inside">
            <span className="ob-exlibris">
              <small>Ex Libris</small>
              Griffin
              <small>Publication</small>
            </span>
          </div>
        </div>
      </div>
      <span className="ob-shadow" />
      <span className="ob-hint">{open ? "Enjoy the read" : "Hover to open"}</span>
    </div>
  );
}

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { posts: blogPosts, reviews: bookReviews, faqs, shelf = [] } = useContent();
  const shelfBooks = shelf.map((b) => ({ title: b.title, author: b.author, img: b.image, bgColor: b.color, series: b.series }));
  const [activeFaq, setActiveFaq] = useState(0);
  const [bookOpen, setBookOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [currentSlide]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const slide = slides[currentSlide];

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="hero-slide-text" key={currentSlide}>
              <div className="hero-badge">
                <span className="pill">New</span>
                <span>Every Genre, Every Voice, Every Story - A Global Platform</span>
              </div>
              {slide.kicker && <span className="hero-kicker">{slide.kicker}</span>}
              <h1 className="hero-title">
                {slide.pre}
                {slide.breakLine ? <br /> : " "}
                <em>{slide.accent}</em>
                {slide.post && ` ${slide.post}`}
              </h1>
              {slide.byline && <p className="hero-byline">{slide.byline}</p>}
              <div className="hero-sub">
                {slide.lead && <strong className="hero-lead">{slide.lead}</strong>}
                {slide.subtitle}
              </div>
              <div className="hero-actions">
                <Link href={slide.link} className="btn btn-primary btn-lg">
                  {slide.buttonText} <ArrowRight size={18} />
                </Link>
                <Link href="/book-store" className="btn btn-outline btn-lg">
                  <BookOpen size={18} /> Browse Book Store
                </Link>
              </div>
            </div>

            {slides.length > 1 && (
            <div className="hero-controls">
              <div className="hero-progress" style={{ "--slide-ms": `${SLIDE_MS}ms` }}>
                {slides.map((_, idx) => (
                  <button
                    key={`${idx}-${currentSlide}`}
                    className={idx === currentSlide ? "active" : idx < currentSlide ? "done" : ""}
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                  >
                    <span />
                  </button>
                ))}
              </div>
              <div className="hero-arrows">
                <button className="icon-btn" onClick={prevSlide} aria-label="Previous slide">
                  <ArrowLeft size={16} />
                </button>
                <button className="icon-btn" onClick={nextSlide} aria-label="Next slide">
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
            )}

            <div className="hero-trust">
              <div><BadgeCheck size={18} /> ISBN &amp; DOI allotment</div>
              <div><Globe2 size={18} /> Worldwide distribution</div>
              <div><ShieldCheck size={18} /> Copyright stays with you</div>
            </div>
          </div>

          <div className={`hero-visual ${bookOpen ? "is-open" : ""}`}>
            <div className="halo" />
            <div className="ring" style={{ width: 520, height: 520 }} />
            <div className="ring" style={{ width: 380, height: 380, animationDirection: "reverse" }} />
            <BookCover book={heroBooks[0]} className="b1" />
            <OpenableBook book={heroBooks[2]} onOpenChange={setBookOpen} />
            <BookCover book={heroBooks[3]} className="b3" />

            <div className="float-chip c1">
              <span className="ic" style={{ background: "var(--primary-soft)", color: "var(--primary-color)" }}>
                <Library size={18} />
              </span>
              <div>
                <strong>500+</strong>
                <span>Books published</span>
              </div>
            </div>
            <div className="float-chip c2">
              <span className="ic" style={{ background: "var(--accent-soft)", color: "var(--accent-color)" }}>
                <Heart size={18} />
              </span>
              <div>
                <strong>98%</strong>
                <span>Author satisfaction</span>
              </div>
            </div>
            <div className="float-chip c3">
              <span className="ic" style={{ background: "var(--ink-soft)", color: "var(--ink)" }}>
                <Sparkles size={18} />
              </span>
              <div>
                <strong>50+</strong>
                <span>Indexed journals</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ TICKER ============ */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...tickerWords, ...tickerWords, ...tickerWords, ...tickerWords].map((w, i) => (
            <span className="ticker-item" key={i}>
              {w} <Sparkles size={16} />
            </span>
          ))}
        </div>
      </div>

      {/* ============ TRUSTED PARTNER ============ */}
      <section className="section">
        <div className="wrap about-grid">
          <div className="about-media reveal reveal-left">
            <div className="frame" />
            <div className="img">
              <img src="/trusted_partner_books.webp" alt="Trusted Academic Books Stack" loading="lazy" decoding="async" />
            </div>
            <div className="years">
              <strong>500+</strong>
              <span>Published authors</span>
            </div>
          </div>

          <div className="reveal reveal-right">
            <span className="eyebrow">Who we are</span>
            <h2 className="section-title">
              Your trusted <em>publishing</em> partner
            </h2>
            <p className="about-tagline">{aboutTagline}</p>
            <div className="section-sub about-copy">
              <p>{welcomeParagraphs[0]}</p>
              <div className={`about-more ${aboutOpen ? "is-open" : ""}`} aria-hidden={!aboutOpen}>
                <div>
                  {welcomeParagraphs.slice(1).map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </div>
              <button type="button" className="about-toggle" onClick={() => setAboutOpen((v) => !v)} aria-expanded={aboutOpen}>
                {aboutOpen ? "Read less" : "Read more"} <ChevronDown size={16} />
              </button>
            </div>

            <ul className="check-list">
              {whyChoose.slice(0, 4).map((w) => w.title).map((t) => (
                <li key={t}>
                  <span className="tick"><Check size={14} strokeWidth={3} /></span>
                  {t}
                </li>
              ))}
            </ul>

            <Link href="/about" className="btn btn-dark">
              About Us <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ STATS ============ */}
      <section style={{ paddingBottom: 110 }}>
        <div className="wrap">
          <div className="stats-band">
            <Stat icon={BookOpen} target={500} suffix="+" label="Published Books" desc="Peer-reviewed academic monographs & volumes" delay="0s" />
            <Stat icon={Quote} target={12000} format={(v) => `${(v / 1000).toFixed(1)}K`} suffix="+" label="Research Citations" desc="Global citation records across leading indexes" delay="0.08s" />
            <Stat icon={Globe2} target={50} suffix="+" label="Indexed Journals" desc="International open-access research databases" delay="0.16s" />
            <Stat icon={Heart} target={98} suffix="%" label="Author Satisfaction" desc="Based on feedback surveys from 500+ authors" delay="0.24s" />
          </div>
        </div>
      </section>

      {/* ============ PUBLISHING JOURNEY ============ */}
      <section className="journey">
        <div className="wrap journey-grid">
          <div className="reveal reveal-left">
            <h2 className="section-title">
              Publish Globally.<br />Reach Further.<br /><em>Make an Impact.</em>
            </h2>
            <p className="section-sub">
              Griffin Publication brings authors, poets, researchers and institutions closer to a global readership
              through professional, ethical and accessible publishing solutions.
            </p>
            <div className="journey-actions">
              <Link href="/publish-book" className="btn btn-primary btn-lg">
                Submit Your Manuscript <ArrowRight size={18} />
              </Link>
              <a href="#services" className="btn btn-outline btn-lg">
                Explore Publishing
              </a>
            </div>
          </div>

          <div className="journey-card reveal reveal-right">
            <h3>Your Publishing Journey Starts Here</h3>
            <ul>
              {journeyPoints.map(([Icon, text]) => (
                <li key={text}>
                  <span className="ic"><Icon size={18} /></span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SectionDivider icon="book" />

      {/* ============ SERVICES ============ */}
      <section id="services" className="section bg-paper-2 svc-section">
        <div className="svc-wide">
          <div className="svc-head reveal">
            <div>
              <span className="eyebrow">What we do</span>
              <h2 className="section-title">
                Our publishing <em>services</em>
              </h2>
            </div>
            <p className="section-sub">
              Comprehensive solutions for all your publishing needs: from a single chapter to a complete journal, handled
              end-to-end by one editorial team.
            </p>
          </div>
          <div className="reveal">
            <ServicesShowcase />
          </div>
        </div>
      </section>

      <SectionDivider icon="quill" />

      {/* ============ MISSION & VISION ============ */}
      <section className="section">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Purpose</span>
            <h2 className="section-title">
              Driven by <em>mission</em>, guided by vision
            </h2>
          </div>
          <div className="mv2">
            {purpose.map((item, i) => (
              <article className={`mv2-row spot ${i % 2 ? "is-flip" : ""}`} key={item.key}>
                <div className={`mv2-media reveal ${i % 2 ? "reveal-right" : "reveal-left"}`}>
                  <span className="mv2-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mv2-orbit" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.img} alt={item.title} loading="lazy" decoding="async" />
                </div>
                <div className="mv2-body reveal" style={{ "--d": "0.12s" }}>
                  <span className="mv2-tag">
                    <span className="ic"><item.icon size={16} /></span>
                    {String(i + 1).padStart(2, "0")} &mdash; {item.tag}
                  </span>
                  <h3>{item.title}</h3>
                  <span className="mv2-rule" aria-hidden="true" />
                  <blockquote>{item.lead}</blockquote>
                  <p>{item.rest}</p>
                  <ul className="mv2-pillars">
                    {item.pillars.map(([Icon, label]) => (
                      <li key={label}>
                        <Icon size={15} /> {label}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider icon="pen" />

      {/* ============ PROCESS ============ */}
      <section className="section bg-paper-2">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">How it works</span>
            <h2 className="section-title">
              Our publication <em>process</em>
            </h2>
            <p className="section-sub">Simple, transparent steps from manuscript to published work</p>
          </div>

          <div className="process-grid reveal">
            {processSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div className="process-step" key={step.title}>
                  <div className="top">
                    <span className="ic"><Icon size={22} /></span>
                    <span className="step-no">Step 0{i + 1}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDivider icon="bookmark" />

      {/* ============ WHY CHOOSE US ============ */}
      <section className="section">
        <div className="wrap why-grid">
          <div className="why-sticky reveal">
            <span className="eyebrow">Why Griffin</span>
            <h2 className="section-title">
              Why <em>choose</em> us?
            </h2>
            <p className="section-sub">
              Ethical, transparent and author-centric publishing for every genre and discipline, from a first poetry
              collection to research chapters, journals and conference proceedings.
            </p>

            <div className="promise-grid">
              {promises.map((p) => {
                const Icon = p.icon;
                return (
                  <div className="promise" key={p.title}>
                    <Icon size={20} className="ic" />
                    <div>
                      <strong>{p.title}</strong>
                      <span>{p.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="why-list">
            {whyChoose.map((w, i) => {
              const Icon = w.icon;
              return (
                <div className="why-item reveal" style={{ "--d": `${i * 0.08}s` }} key={w.title}>
                  <span className="ic"><Icon size={24} /></span>
                  <div>
                    <h3>{w.title}</h3>
                    <p>{w.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDivider icon="library" />

      {/* ============ RECENT BOOKS ============ */}
      {shelfBooks.length > 0 && (
      <section className="section bg-paper-2" style={{ paddingBottom: 60 }}>
        <div className="wrap">
          <div className="section-head reveal" style={{ marginBottom: 20 }}>
            <span className="eyebrow">Fresh off the press</span>
            <h2 className="section-title">
              Recently <em>published</em> books
            </h2>
          </div>
        </div>
        <div className="shelf">
          <div className="shelf-track">
            {[...shelfBooks, ...shelfBooks, ...shelfBooks, ...shelfBooks].map((book, i) => (
              <div className="shelf-book" key={i}>
                <BookCover book={book} />
                <div className="caption">
                  <strong>{book.title}</strong>
                  <span>{book.author}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <Link href="/book-store" className="btn btn-outline">
            Visit the Book Store <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      )}

      <SectionDivider icon="book" />

      {/* ============ BOOK REVIEWS ============ */}
      <section className="section">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Book reviews</span>
            <h2 className="section-title">
              Reviews of our latest <em>books</em>
            </h2>
            <p className="section-sub">
              Editorial reviews of recent Griffin titles, from textbooks to research volumes.
            </p>
          </div>
          <div className="rv-grid">
            {bookReviews.slice(0, 3).map((r, i) => (
              <ReviewCard key={r._id} review={r} delay={i * 0.1} />
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link href="/book-reviews" className="btn btn-outline">
              Read all reviews <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <SectionDivider icon="quill" />

      {/* ============ DISTRIBUTION ============ */}
      <section className="section-tight">
        <div className="wrap">
          <div className="section-head reveal" style={{ marginBottom: 44 }}>
            <span className="eyebrow">Distribution network</span>
            <h2 className="section-title">
              Your book, <em>everywhere</em> readers are
            </h2>
            <p className="section-sub">
              We do not just publish your book, we ensure it reaches readers worldwide. Once published, your book will be
              made available through major national and international e-commerce platforms, enhancing its visibility and
              accessibility.
            </p>
          </div>

          <div className="dist-row reveal">
            <div className="dist-logo" aria-label="Amazon">
              <span style={{ fontSize: 24, fontWeight: 900, color: "#111", letterSpacing: "-1px" }}>amazon</span>
              <span style={{ color: "#ff9900", fontSize: 20, fontWeight: 700 }}>➔</span>
            </div>
            <div className="dist-logo" aria-label="Flipkart">
              <span style={{ fontSize: 21, fontWeight: 700, color: "#2874f0", fontStyle: "italic" }}>Flipkart</span>
              <span style={{ background: "#ffe11b", color: "#2874f0", padding: "2px 6px", borderRadius: 3, fontSize: 10, fontWeight: 700 }}>Plus</span>
            </div>
            <div className="dist-logo" aria-label="Google Play">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M3 2.5v19l15-9.5L3 2.5z" fill="#4285F4" />
                <path d="M3 2.5l11.5 11.5 3.5-2.2L3 2.5z" fill="#EA4335" />
                <path d="M14.5 14L3 21.5l15-9.5-3.5-2z" fill="#FBBC05" />
                <path d="M18 12l4-2.5-4-2.5v5z" fill="#34A853" />
              </svg>
              <span style={{ fontSize: 19, fontWeight: 600, color: "#5f6368" }}>Google Play</span>
            </div>
            <div className="dist-logo" aria-label="Amazon Kindle">
              <span style={{ fontSize: 19, fontWeight: 700, color: "#333", letterSpacing: "-0.5px" }}>amazon</span>
              <span style={{ fontSize: 19, color: "#ff9900", fontWeight: 300 }}>kindle</span>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider icon="pen" />

      {/* ============ BLOG ============ */}
      <section className="section bg-paper-2">
        <div className="wrap">
          <div className="blog-head reveal">
            <div className="section-head left" style={{ marginBottom: 0 }}>
              <span className="eyebrow">From the blog</span>
              <h2 className="section-title">
                Guides &amp; insights for <em>authors</em>
              </h2>
            </div>
            <Link href="/blog" className="btn btn-outline">
              View all articles <ArrowRight size={16} />
            </Link>
          </div>
          <div className="blog-grid">
            {blogPosts.slice(0, 3).map((post, i) => (
              <BlogCard key={post.slug} post={post} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      <SectionDivider icon="bookmark" />

      {/* ============ FAQ ============ */}
      <section className="section bg-surface">
        <div className="wrap faq-grid">
          <div className="reveal">
            <div className="section-head left" style={{ marginBottom: 0 }}>
              <span className="eyebrow">FAQs</span>
              <h2 className="section-title">
                Questions authors <em>often</em> ask
              </h2>
              <p className="section-sub">Everything you need to know before you send us your manuscript.</p>
            </div>
            <div className="faq-help">
              <h4>Still have questions?</h4>
              <p>Our editorial desk replies within one working day.</p>
              <Link href="/contact" className="btn btn-primary btn-sm">
                <MessageCircle size={16} /> Contact the team
              </Link>
            </div>
          </div>

          <div className="faq-list">
            {faqs.map((f, i) => {
              const open = activeFaq === i;
              return (
                <div className={`faq-item reveal ${open ? "open" : ""}`} style={{ "--d": `${i * 0.05}s` }} key={f._id}>
                  <button className="faq-q" onClick={() => setActiveFaq(open ? -1 : i)} aria-expanded={open}>
                    <span>{f.question}</span>
                    <span className="plus"><Plus size={16} /></span>
                  </button>
                  <div className="faq-a">
                    <div>
                      <p>{f.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDivider icon="book" />

      {/* ============ SHOWCASE ============ */}
      <section className="section">
        <div className="wrap showcase">
          <div className="reveal reveal-left">
            <span className="eyebrow">For researchers worldwide</span>
            <h2 className="section-title">
              Supportive publishing for <em>researchers</em> worldwide
            </h2>
            <p className="section-sub">
              We provide a comprehensive framework to assist you from abstract formulation to printing. Submit whole
              edited books, research chapters, or individual papers to our indexed academic journals.
            </p>
            <div className="hero-actions">
              <Link href="/publish-book" className="btn btn-dark">
                Publish Book <ArrowRight size={16} />
              </Link>
              <Link href="/book-store" className="btn btn-outline">
                Browse Book Store
              </Link>
            </div>
          </div>
          <div className="showcase-media reveal reveal-right">
            <div className="img">
              <img
                src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=900"
                alt="Academic books"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="badge">
              <strong>500+</strong>
              <span>Published<br />authors</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
