import React, { Suspense, lazy, useEffect } from "react";
import Banner from "../components/Home/Banner";
import Hip from "../components/Home/Hip";
import About from "../components/Home/About";
import Work from "../components/Home/Work";
import Who from "../components/OurBrand/Who";

const CaseScroll = lazy(() => import("../components/Home/CaseScroll"));

function Home() {
  /* Arriving from another page at /#team, for example: the browser looks for
     the section before it has been drawn, so go there once it exists. */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main id="top">
      <Banner />
      <Suspense fallback={<div style={{ height: "260vh", background: "#ffd23f" }} />}>
        <CaseScroll />
      </Suspense>
      <Hip />
      <About />
      <Work />
      <Who />
    </main>
  );
}

export default Home;
