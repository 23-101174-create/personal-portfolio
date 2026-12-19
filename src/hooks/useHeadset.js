import { useEffect, useState } from "react";

function useHeadset() {
  const [headset, setHeadset] = useState("checking");

  useEffect(() => {
    let alive = true;
    const check = async () => {
      let found = false;
      try {
        found = !!navigator.xr && (await navigator.xr.isSessionSupported("immersive-vr"));
      } catch {
        found = false;
      }
      if (alive) setHeadset(found ? "yes" : "no");
    };
    check();
    return () => {
      alive = false;
    };
  }, []);

  return headset;
}

export default useHeadset;
