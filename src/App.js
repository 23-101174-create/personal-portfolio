import { useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import Cursor from "./components/Cursor/Cursor";
import Preloader from "./components/Preloader/Preloader";
import Intro from "./pages/Intro/Intro";
import Home from "./pages/Home/Home";
import AboutMe from "./pages/AboutMe/AboutMe";

function App() {
  const location = useLocation();
  const [stage, setStage] = useState(location.pathname === "/" ? "loading" : "site");

  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <AnimatePresence>
        {stage === "loading" && <Preloader onFinish={() => setStage("intro")} />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {stage === "intro" && <Intro key="intro" onEnter={() => setStage("site")} />}
        {stage === "site" && (
          <Routes location={location} key={location.pathname}>
            <Route path="/about" element={<AboutMe />} />
            <Route path="*" element={<Home />} />
          </Routes>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
