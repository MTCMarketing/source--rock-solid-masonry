import React from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";

export default function NotFound() {
  return (
    <Layout>
      <section className="section notfound">
        <div className="wrap head">
          <p className="eyebrow">404</p>
          <h2>This page isn't here.</h2>
          <a className="btn btn--brand" href="/">
            Back to home
          </a>
        </div>
      </section>
    </Layout>
  );
}

export const Head = () => <Seo title="Page not found | Rock Solid Masonry & Construction" />;
