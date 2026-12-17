import React, { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";
import { work } from "../data/site";

/** Gallery of the owner's own job photos with a simple keyboard-friendly lightbox. */
export default function Work() {
  const [open, setOpen] = useState(-1);
  const go = useCallback((d) => setOpen((i) => (i + d + work.length) % work.length), []);

  useEffect(() => {
    if (open < 0) return;
    const key = (e) => {
      if (e.key === "Escape") setOpen(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [open, go]);

  return (
    <section className="section work" id="work">
      <div className="wrap">
        <div className="head">
          <p className="eyebrow">Our Work</p>
          <h2>Real projects. Real stone.</h2>
          <p>A few recent jobs from around Kitsap County, straight from our crew.</p>
        </div>
        <div className="gallery">
          {work.map((w, i) => (
            <button key={w.src} className={`gallery__item${w.wide ? " gallery__item--wide" : ""}`} onClick={() => setOpen(i)} aria-label={`View photo: ${w.alt}`}>
              <img src={w.src} alt={w.alt} width="600" height="800" />
            </button>
          ))}
        </div>
      </div>
      {open >= 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Project photo" onClick={() => setOpen(-1)}>
          <img src={work[open].src} alt={work[open].alt} onClick={(e) => e.stopPropagation()} />
          <button className="lightbox__btn lightbox__close" aria-label="Close" onClick={() => setOpen(-1)}>
            <Icon name="close" size={26} />
          </button>
          <button className="lightbox__btn lightbox__prev" aria-label="Previous photo" onClick={(e) => (e.stopPropagation(), go(-1))}>
            <Icon name="left" size={30} />
          </button>
          <button className="lightbox__btn lightbox__next" aria-label="Next photo" onClick={(e) => (e.stopPropagation(), go(1))}>
            <Icon name="right" size={30} />
          </button>
          <span className="lightbox__count">
            {open + 1} / {work.length}
          </span>
        </div>
      )}
    </section>
  );
}
