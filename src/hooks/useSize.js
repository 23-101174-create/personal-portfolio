import { useEffect, useState } from "react";

const read = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight });

function useSize() {
  const [size, setSize] = useState(read);

  useEffect(() => {
    const change = () => setSize(read());
    window.addEventListener("resize", change);
    return () => window.removeEventListener("resize", change);
  }, []);

  return size;
}

export default useSize;
