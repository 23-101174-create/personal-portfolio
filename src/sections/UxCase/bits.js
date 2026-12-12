import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];

export function Mask({ children, delay = 0, className = "", show = true }) {
  const watch =
    show === "view"
      ? { initial: "hide", whileInView: "show", viewport: { once: true, margin: "-10% 0px" } }
      : { initial: "hide", animate: "show" };
  return (
    <motion.span className={`ux-mask ${className}`} {...watch}>
      <motion.span
        variants={{ hide: { y: "110%" }, show: { y: 0 } }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

export function Phone({ screen, onClick, children }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      className="ux-phone"
      onClick={onClick}
      aria-label={onClick ? `Open the ${screen.name} screen` : undefined}
    >
      <span>
        <img
          src={screen.src}
          width={screen.width}
          height={screen.height}
          alt={`CampusConnect ${screen.name}`}
        />
        {children}
      </span>
    </Tag>
  );
}

export function Lightbox({ image, onClose }) {
  useEffect(() => {
    if (!image) return;
    const key = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          className="ux-box"
          role="dialog"
          aria-modal="true"
          aria-label={image.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
        >
          <motion.img
            src={image.src}
            alt={image.name}
            initial={{ scale: 0.92, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.5, ease }}
            onClick={(e) => e.stopPropagation()}
          />
          <button type="button" className="ux-box-close" onClick={onClose} aria-label="Close">
            <span />
            <span />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Roll({ children }) {
  return (
    <span className="ux-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
