"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import { useContent } from "../../context/ContentContext";

// Photo height and distance from the top, as a share of the strip height. Repeats along the strip.
const LEVELS = [
  [1, 0],
  [0.72, 0.2],
  [0.85, 0.05],
  [0.72, 0.26],
  [1, 0.02],
  [0.8, 0.14],
];
const COPIES = 3; // the photos repeat so the strip can loop without a gap
const SPEED = 55; // pixels per second

/* Photos that start moving by themselves. Can also be dragged, swiped or scrolled. */
function PhotoStrip({ items, stopped, onView }) {
  const stripRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const still = useRef(false);
  const hovering = useRef(false);
  const focused = useRef(false);
  const touching = useRef(false);
  const drag = useRef(null); // { x, moved } while the mouse button is down
  const dragged = useRef(false);

  useEffect(() => {
    still.current = paused || stopped;
  }, [paused, stopped]);

  useEffect(() => {
    const strip = stripRef.current;
    let raf;
    let last = performance.now();
    let speed = SPEED;
    let pos = null;

    const tick = (now) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      // width of one full set of photos
      const set = strip.children[items.length].offsetLeft - strip.children[0].offsetLeft;
      if (pos === null) pos = set / 2;
      else if (Math.abs(strip.scrollLeft - pos) > 2) pos = strip.scrollLeft; // moved by the visitor

      const hold = still.current || focused.current || touching.current || drag.current;
      const target = hold ? 0 : hovering.current ? SPEED * 0.4 : SPEED;
      speed = hold ? 0 : speed + (target - speed) * Math.min(1, dt * 5);
      pos += speed * dt;
      if (pos >= set * 1.5) pos -= set;
      else if (pos < set * 0.5) pos += set;
      if (Math.abs(strip.scrollLeft - pos) > 0.01) strip.scrollLeft = pos;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      drag.current.x = e.clientX;
      drag.current.moved += Math.abs(dx);
      if (drag.current.moved > 5) dragged.current = true;
      strip.scrollLeft -= dx;
      pos = strip.scrollLeft;
    };
    const onUp = () => {
      drag.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [items.length]);

  return (
    <>
      <div
        className="gallery-strip"
        ref={stripRef}
        onMouseEnter={() => (hovering.current = true)}
        onMouseLeave={() => (hovering.current = false)}
        onMouseDown={(e) => {
          dragged.current = false;
          if (e.button === 0) drag.current = { x: e.clientX, moved: 0 };
        }}
        onTouchStart={() => {
          dragged.current = false;
          touching.current = true;
        }}
        onTouchEnd={() => (touching.current = false)}
        onTouchCancel={() => (touching.current = false)}
        onKeyUp={(e) => e.key === "Tab" && (focused.current = true)} // hold still while tabbing through photos
        onBlur={() => (focused.current = false)}
      >
        {Array.from({ length: COPIES }, (_, copy) =>
          items.map((item, index) => {
            const [height, top] = LEVELS[index % LEVELS.length];
            const repeat = copy !== 1; // the middle copy is the one for keyboards and screen readers
            return (
              <button
                type="button"
                key={`${copy}-${item._id}`}
                className="gallery-photo"
                data-cursor="View"
                aria-hidden={repeat || undefined}
                tabIndex={repeat ? -1 : 0}
                aria-label={`View photo: ${item.title}`}
                style={{ "--h": height, "--top": top, "--ratio": item.ratio }}
                onClick={() => !dragged.current && onView(index)}
              >
                <span className="gallery-frame">
                  <img src={item.image} alt="" draggable={false} style={{ objectPosition: item.focus }} />
                </span>
                <span className="gallery-cat">{item.category}</span>
                <span className="gallery-title">{item.title}</span>
              </button>
            );
          })
        )}
      </div>
      <button type="button" className="gallery-pause" onClick={() => setPaused((v) => !v)}>
        {paused ? <Play size={16} /> : <Pause size={16} />} {paused ? "Play" : "Pause"}
      </button>
    </>
  );
}

/* Full-screen viewer. Rendered in <body> so page transforms can't offset it. */
function PhotoViewer({ items, index, onChange, onClose }) {
  const viewerRef = useRef(null);
  const item = items[index];
  const many = items.length > 1;
  const step = (n) => onChange((index + n + items.length) % items.length);

  useEffect(() => {
    const opener = document.activeElement;
    viewerRef.current.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight" && many) step(1);
    else if (e.key === "ArrowLeft" && many) step(-1);
    else if (e.key === "Tab") {
      // keep keyboard focus inside the viewer
      const buttons = [...viewerRef.current.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement);
      const next = at === -1 ? (e.shiftKey ? buttons.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
      e.preventDefault();
      buttons[next].focus();
    }
  };

  return createPortal(
    <div
      className="gv"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      tabIndex={-1}
      ref={viewerRef}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <figure className="gv-figure" key={item._id}>
        <img src={item.image.replace("w=900", "w=1600")} alt={item.title} />
        <figcaption>
          <strong>{item.title}</strong>
          <span>{item.description}</span>
        </figcaption>
      </figure>
      <button type="button" className="icon-btn gv-close" onClick={onClose} aria-label="Close photo">
        <X size={20} />
      </button>
      {many && (
        <>
          <button type="button" className="icon-btn gv-prev" onClick={() => step(-1)} aria-label="Previous photo">
            <ArrowLeft size={20} />
          </button>
          <button type="button" className="icon-btn gv-next" onClick={() => step(1)} aria-label="Next photo">
            <ArrowRight size={20} />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}

export default function GalleryPage() {
  const { gallery: galleryItems } = useContent();
  const categories = ["All", ...new Set(galleryItems.map((item) => item.category))];
  const [activeFilter, setActiveFilter] = useState("All");
  const [viewing, setViewing] = useState(null); // index of the enlarged photo

  const items = activeFilter === "All" ? galleryItems : galleryItems.filter((item) => item.category === activeFilter);

  // Up to three columns, filled left to right
  const columnCount = Math.min(3, items.length);
  const columns = Array.from({ length: columnCount }, (_, col) =>
    items.map((item, index) => ({ item, index })).filter(({ index }) => index % columnCount === col)
  );

  return (
    <div className="gallery-page">
      <div className="wrap gallery-top">
        <h1>
          Photo &amp; <em>Event</em> Gallery
        </h1>
        <div className="gallery-filters" role="group" aria-label="Filter photos by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={activeFilter === cat ? "active" : ""}
              aria-pressed={activeFilter === cat}
              onClick={() => setActiveFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {activeFilter === "All" && items.length >= 4 ? (
        <PhotoStrip items={items} stopped={viewing !== null} onView={setViewing} />
      ) : (
        /* key: changing the filter deals the photos out again */
        <div className={`wrap gallery-wall cols-${columnCount}`} key={activeFilter}>
          {columns.map((column, col) => (
            <div className="gallery-col" key={col} style={{ "--from": (columnCount - 1) / 2 - col }}>
              {column.map(({ item, index }) => (
                <button
                  type="button"
                  key={item._id}
                  className={`gallery-photo ${index % 2 ? "is-right" : ""}`}
                  data-cursor="View"
                  aria-label={`View photo: ${item.title}`}
                  style={{ "--i": index, order: index }}
                  onClick={() => setViewing(index)}
                >
                  <span className="gallery-frame" style={{ aspectRatio: item.ratio }}>
                    <img src={item.image} alt="" style={{ objectPosition: item.focus }} />
                  </span>
                  <span className="gallery-cat">{item.category}</span>
                  <span className="gallery-title">{item.title}</span>
                  <span className="gallery-desc">{item.description}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {viewing !== null && (
        <PhotoViewer items={items} index={viewing} onChange={setViewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
