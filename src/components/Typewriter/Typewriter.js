import { useEffect, useState } from "react";
import "./Typewriter.css";

function Typewriter({ text, delay = 0, speed = 35, className = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= text.length) return;

    const wait = count === 0 ? delay * 1000 : speed;
    const timer = setTimeout(() => setCount(count + 1), wait);
    return () => clearTimeout(timer);
  }, [count, text, delay, speed]);

  return (
    <p className={className}>
      {text.slice(0, count)}
      <span className="typewriter-cursor">_</span>
    </p>
  );
}

export default Typewriter;
