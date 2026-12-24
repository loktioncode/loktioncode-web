import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Portfolio from "./pages/Portfolio";
import Header from "./components/Header";
import PageTransition from "./components/PageTransition";
import BackToTop from "./components/BackToTop";
import ContactBar from "./components/ContactBar";
import Footer from "./components/Home/Footer";

function App() {
  return (
    <div className="app-shell">
      <Router>
        <PageTransition>
          {(location) => (
            <>
              <Header page={location.pathname} />
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <Footer />
            </>
          )}
        </PageTransition>
        <ContactBar />
        <BackToTop />
      </Router>
    </div>
  );
}

export default App;
