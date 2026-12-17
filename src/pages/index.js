import React from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import Work from "../components/Work";
import { Hero, About, Services, Process, Reviews, Contact } from "../components/Sections";

export default function HomePage() {
  return (
    <Layout>
      <Hero />
      <About />
      <Services />
      <Work />
      <Process />
      <Reviews />
      <Contact />
    </Layout>
  );
}

export const Head = () => <Seo />;
