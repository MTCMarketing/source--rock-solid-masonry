import React from "react";
import { business, reviews } from "../data/site";

const TITLE = "Rock Solid Masonry & Construction | Custom Brick, Block & Stone in Kitsap County";
const DESC =
  "Custom brick, block and stone masonry, outdoor fireplaces and chimney work for homeowners and builders in the Kitsap area for over 20 years. Call (360) 620-8380.";
const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#1e4d3b"/><path d="M9 34h13v6H9zM24 34h15v6H24zM9 26h19v6H9zM30 26h9v6h-9zM14 18h11v6H14zM27 18h8v6h-8zM19 10h10v6H19z" fill="#fff"/></svg>'
  );

export default function Seo({ title = TITLE, description = DESC }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: business.name,
    telephone: "+13606208380",
    description: DESC,
    areaServed: "Kitsap County, WA",
    aggregateRating: { "@type": "AggregateRating", ratingValue: business.rating, reviewCount: business.reviewCount },
    review: reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      reviewRating: { "@type": "Rating", ratingValue: 5 },
      reviewBody: r.text,
    })),
  };
  return (
    <>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="theme-color" content="#1e4d3b" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content="/images/hero.webp" />
      <link rel="icon" href={FAVICON} />
      <link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/images/hero.webp" as="image" />
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
    </>
  );
}
