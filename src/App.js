import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Cursor from "./components/Cursor/Cursor";
import Preloader from "./components/Preloader/Preloader";
import Intro from "./pages/Intro/Intro";
import Home from "./pages/Home/Home";

function App() {
  const [stage, setStage] = useState("loading");

  return (
    <>
      <Cursor />
      <AnimatePresence>
        {stage === "loading" && <Preloader onFinish={() => setStage("intro")} />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {stage === "intro" && <Intro key="intro" onEnter={() => setStage("home")} />}
        {stage === "home" && <Home key="home" />}
      </AnimatePresence>
    </>
  );
}

export default App;
