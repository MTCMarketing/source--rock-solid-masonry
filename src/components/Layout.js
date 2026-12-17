import React, { useEffect, useState } from "react";
import Icon from "./Icon";
import { business, nav } from "../data/site";

/** Stacked-stone mark used in the header, footer and favicon. */
export const Logo = ({ light }) => (
  <a className={`logo${light ? " logo--light" : ""}`} href="/#top" aria-label={`${business.name} home`}>
    <svg className="logo__mark" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="var(--brand)" />
      <path d="M9 34h13v6H9zM24 34h15v6H24zM9 26h19v6H9zM30 26h9v6h-9zM14 18h11v6H14zM27 18h8v6h-8zM19 10h10v6H19z" fill="#fff" />
    </svg>
    <span className="logo__text">
      <b>Rock Solid</b>
      <small>Masonry &amp; Construction</small>
    </span>
  </a>
);

function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`header${solid || open ? " header--solid" : ""}`}>
      <div className="wrap header__in">
        <Logo light={!solid && !open} />
        <nav className={`nav${open ? " nav--open" : ""}`} aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="btn btn--brand header__call" href={business.phoneHref}>
          <Icon name="phone" size={18} /> {business.phone}
        </a>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} size={26} />
        </button>
      </div>
    </header>
  );
}

/** Floating switch between the two brand colors. Evergreen is the default. */
function ThemeToggle() {
  const [blue, setBlue] = useState(false);
  useEffect(() => {
    try {
      setBlue(localStorage.getItem("rs-theme") === "blue");
    } catch (e) {}
  }, []);
  useEffect(() => {
    document.documentElement.dataset.brand = blue ? "blue" : "evergreen";
    try {
      localStorage.setItem("rs-theme", blue ? "blue" : "evergreen");
    } catch (e) {}
  }, [blue]);
  return (
    <button className="theme" onClick={() => setBlue(!blue)} aria-label={`Switch color to ${blue ? "evergreen" : "blue"}`}>
      <Icon name="palette" size={18} />
      <span className={`theme__dot theme__dot--g${!blue ? " on" : ""}`} />
      <span className={`theme__dot theme__dot--b${blue ? " on" : ""}`} />
      <span className="theme__label">{blue ? "Blue" : "Evergreen"}</span>
    </button>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <div>
          <Logo light />
          <p>{business.slogan}</p>
        </div>
        <div>
          <h4>Explore</h4>
          {nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </div>
        <div>
          <h4>Get in touch</h4>
          <a href={business.phoneHref}>{business.phone}</a>
          <span>Serving {business.area}</span>
          <a href={business.reviewsLink} target="_blank" rel="noreferrer">
            Read our Google reviews
          </a>
        </div>
      </div>
      <div className="wrap footer__base">
        © {new Date().getFullYear()} {business.name}. All rights reserved.
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ThemeToggle />
      <a className="mobilebar" href={business.phoneHref}>
        <Icon name="phone" size={20} /> Call Now · {business.phone}
      </a>
    </>
  );
}
