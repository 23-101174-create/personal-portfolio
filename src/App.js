import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Preloader from "./components/Preloader/Preloader";
import Home from "./pages/Home/Home";

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <AnimatePresence>
        {loading && <Preloader onFinish={() => setLoading(false)} />}
      </AnimatePresence>
      {!loading && <Home />}
    </>
  );
}

export default App;
