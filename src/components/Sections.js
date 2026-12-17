import React, { useState } from "react";
import Icon, { Stars } from "./Icon";
import { business, services, steps, reviews, areas } from "../data/site";

export function Hero() {
  return (
    <section className="hero" id="top">
      <img className="hero__bg" src="/images/hero.webp" alt="" width="1920" height="1080" fetchpriority="high" />
      <div className="wrap hero__in">
        <p className="eyebrow eyebrow--light">Kitsap County Masonry · Over 20 Years</p>
        <h1>
          Built in stone.
          <br />
          <span>Built to last.</span>
        </h1>
        <p className="hero__lead">{business.slogan}</p>
        <div className="hero__cta">
          <a className="btn btn--brand btn--lg" href={business.phoneHref}>
            <Icon name="phone" /> Call {business.phone}
          </a>
          <a className="btn btn--ghost btn--lg" href="#work">
            See Our Work <Icon name="arrow" />
          </a>
        </div>
        <a className="hero__rating" href={business.reviewsLink} target="_blank" rel="noreferrer">
          <b>5.0</b>
          <Stars />
          <span>Rated 5 stars on Google</span>
        </a>
      </div>
      <div className="wrap">
        <ul className="stats">
          <li>
            <b>{business.years}</b>
            <span>Years of masonry</span>
          </li>
          <li>
            <b>5.0★</b>
            <span>Google rating</span>
          </li>
          <li>
            <b>3</b>
            <span>Brick · Block · Stone</span>
          </li>
          <li>
            <b>100%</b>
            <span>Custom, hand-set work</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="section about" id="about">
      <div className="wrap about__in">
        <div className="about__media">
          <img className="about__img" src="/images/about.webp" alt="Stonemason shaping natural stone by hand" width="900" height="1100" loading="lazy" />
          <div className="about__badge">
            <b>{business.years}</b>
            <span>
              years in
              <br />
              Kitsap County
            </span>
          </div>
        </div>
        <div>
          <p className="eyebrow">About Rock Solid</p>
          <h2>Masonry craftsmen who specialize in the stone side of things.</h2>
          <p className="lead">
            Rock Solid Masonry &amp; Construction is a local, owner-run masonry company led by {business.owner}. For more than two decades
            we have built custom brick, block and stone work for Kitsap homeowners and the builders who trust us on their projects.
          </p>
          <p>
            Stone is our passion. From a single hearth to a full outdoor living space, every piece is chosen, shaped and set by hand, with
            clear communication from the first conversation to the final clean-up.
          </p>
          <ul className="checks">
            {["Owner on every job", "Clean, respectful job sites", "Homeowners & builders", "Clear, honest communication"].map((t) => (
              <li key={t}>
                <Icon name="check" size={18} /> {t}
              </li>
            ))}
          </ul>
          <a className="btn btn--brand" href={business.phoneHref}>
            <Icon name="phone" size={18} /> Talk to {business.owner}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const [feature, ...rest] = services;
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="head">
          <p className="eyebrow">What We Build</p>
          <h2>Brick, block &amp; stone, done right.</h2>
          <p>Custom masonry for homes, yards and new construction across the Kitsap Peninsula.</p>
        </div>
        <article className="feature">
          <img src={feature.img} alt={feature.alt} width="1400" height="933" loading="lazy" />
          <div className="feature__body">
            <span className="tag">Our Specialty</span>
            <h3>{feature.title}</h3>
            <p>{feature.lead}</p>
            <ul className="checks checks--light">
              {feature.points.map((p) => (
                <li key={p}>
                  <Icon name="check" size={18} /> {p}
                </li>
              ))}
            </ul>
          </div>
        </article>
        <div className="cards">
          {rest.map((s) => (
            <article className="card" key={s.id}>
              <div className="card__img">
                <img src={s.img} alt={s.alt} width="800" height="560" loading="lazy" />
              </div>
              <div className="card__body">
                <h3>{s.title}</h3>
                <p>{s.lead}</p>
              </div>
            </article>
          ))}
          <article className="card card--cta">
            <h3>Have a project in mind?</h3>
            <p>Tell us about it and let's talk through your ideas.</p>
            <a className="btn btn--light" href={business.phoneHref}>
              <Icon name="phone" size={18} /> {business.phone}
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="process">
      <div className="wrap">
        <div className="head head--light">
          <p className="eyebrow eyebrow--light">How We Work</p>
          <h2>From first visit to final sweep.</h2>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.t}>
              <span>0{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Reviews() {
  const [top, ...rest] = reviews;
  return (
    <section className="section reviews" id="reviews">
      <div className="wrap">
        <div className="reviews__top">
          <div className="head head--left">
            <p className="eyebrow">Reviews</p>
            <h2>What Kitsap homeowners say.</h2>
          </div>
          <a className="score" href={business.reviewsLink} target="_blank" rel="noreferrer">
            <b>5.0</b>
            <div>
              <Stars size={18} />
              <span>Based on Google reviews</span>
            </div>
          </a>
        </div>
        <div className="reviews__grid">
          <figure className="quote quote--big">
            <Icon name="quote" size={44} className="quote__mark" />
            <blockquote>{top.text}</blockquote>
            <figcaption>
              <Stars />
              <b>{top.author}</b>
              <span>Google review · {top.date}</span>
            </figcaption>
          </figure>
          {rest.map((r) => (
            <figure className="quote" key={r.author}>
              <Stars />
              <blockquote>{r.text}</blockquote>
              <figcaption>
                <span className="avatar">{r.author[0].toUpperCase()}</span>
                <b>{r.author}</b>
                <span>{r.date}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section className="section contact" id="contact">
      <div className="wrap contact__in">
        <div className="contact__info">
          <p className="eyebrow eyebrow--light">Get in Touch</p>
          <h2>Let's build something that lasts.</h2>
          <p>Call or send a few details about your project. {business.owner} will get back to you to talk through your project.</p>
          <a className="contact__phone" href={business.phoneHref}>
            <Icon name="phone" size={26} />
            <span>
              <small>Call or text</small>
              {business.phone}
            </span>
          </a>
          <h4>
            <Icon name="pin" size={18} /> Proudly serving the Kitsap area
          </h4>
          <ul className="areas">
            {areas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          {sent ? (
            <div className="form__done">
              <Icon name="check" size={40} />
              <h3>Thanks, we got it!</h3>
              <p>We'll be in touch shortly. For the fastest answer, call {business.phone}.</p>
            </div>
          ) : (
            <>
              <h3>Start your project</h3>
              <div className="form__row">
                <label>
                  Name
                  <input name="name" required autoComplete="name" />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" required autoComplete="tel" />
                </label>
              </div>
              <label>
                Project type
                <select name="type" defaultValue="">
                  <option value="" disabled>
                    Choose one
                  </option>
                  {services.map((s) => (
                    <option key={s.id}>{s.title}</option>
                  ))}
                  <option>Something else</option>
                </select>
              </label>
              <label>
                Tell us about your project
                <textarea name="message" rows="4" />
              </label>
              <button className="btn btn--brand btn--lg btn--block" type="submit">
                Send Request <Icon name="arrow" />
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
