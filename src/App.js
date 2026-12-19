import { Suspense, lazy, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Cursor from "./components/Cursor/Cursor";
import Preloader from "./components/Preloader/Preloader";
import Home from "./pages/Home/Home";
import AboutMe from "./pages/AboutMe/AboutMe";
import Projects from "./pages/Projects/Projects";
import Categories from "./pages/Categories/Categories";
import Gallery from "./pages/Gallery/Gallery";
import Services from "./pages/Services/Services";
import UxCase from "./pages/UxCase/UxCase";
import ProjectDetails from "./pages/ProjectDetails/ProjectDetails";
import CaseStudy from "./pages/CaseStudy/CaseStudy";
import ContactMe from "./pages/ContactMe/ContactMe";
import ThankYou from "./pages/ThankYou/ThankYou";
import Sitemap from "./pages/Sitemap/Sitemap";
import Resume from "./pages/Resume/Resume";
import Vr from "./pages/Vr/Vr";
import NotFound from "./pages/NotFound/NotFound";
import "./styles/global.css";

const Exhibition = process.env.NODE_ENV === "development" ? lazy(() => import("./pages/VrMuseum/VrMuseum")) : null;

function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(location.pathname === "/");

  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <AnimatePresence>{loading && <Preloader onFinish={() => setLoading(false)} />}</AnimatePresence>
      <AnimatePresence mode="wait">
        {!loading && (
          <Routes location={location} key={location.pathname}>
            <Route path="/about" element={<AboutMe />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/services" element={<Services />} />
            <Route path="/ux-case-study" element={<UxCase />} />
            <Route path="/projects/:slug" element={<ProjectDetails />} />
            <Route path="/projects/:slug/case-study" element={<CaseStudy />} />
            <Route path="/contact" element={<ContactMe />} />
            <Route path="/thank-you" element={<ThankYou />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/vr" element={<Vr />} />
            {Exhibition && (
              <Route
                path="/vr-preview"
                element={
                  <Suspense fallback={null}>
                    <Exhibition />
                  </Suspense>
                }
              />
            )}
            <Route path="/vr-museum" element={<Navigate to="/vr" replace />} />
            <Route path="/" element={<Home />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
