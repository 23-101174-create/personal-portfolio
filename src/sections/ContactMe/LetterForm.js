import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { sendLetter } from "../../data/content";
import { skipCurtain } from "../../components/Curtain/Curtain";
import Shape from "../../components/Shape/Shape";
import Magnet from "../../components/Magnet/Magnet";
import Envelope from "./Envelope";
import "./LetterForm.css";

const types = [
  "UI/UX Design",
  "Branding & Visual Identity",
  "Web Design",
  "Front-End Development",
  "3D Design",
  "Collaboration",
  "Other",
];
const empty = { name: "", email: "", type: types[0], subject: "", message: "" };

const check = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "I'd love to know your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "This email doesn't look right.";
  if (!form.subject.trim()) errors.subject = "Give your letter a subject.";
  if (form.message.trim().length < 10) errors.message = "Tell me a little more (10 letters at least).";
  return errors;
};

function Error({ name, error }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.span
          id={`${name}-error`}
          className="field-message"
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -8, opacity: 0 }}
        >
          {error}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Question({ n, label, htmlFor, error, children, wide }) {
  return (
    <motion.div
      className={`ask ${error ? "ask-error" : ""} ${wide ? "ask-wide" : ""}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.span
        className="ask-rule"
        aria-hidden="true"
        variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
        transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.span
        className="ask-number"
        aria-hidden="true"
        variants={{ hidden: { y: "100%" }, shown: { y: "0%" } }}
        transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        {String(n).padStart(2, "0")}
      </motion.span>
      <motion.label
        className="ask-label"
        htmlFor={htmlFor}
        variants={{ hidden: { y: 30, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {label}
      </motion.label>
      <motion.div
        className="ask-field"
        variants={{ hidden: { y: 30, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
        transition={{ duration: 0.7, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function SendButton({ busy }) {
  const text = busy ? "Sending…" : "Send my letter";
  return (
    <Magnet>
      <button type="submit" className="send" disabled={busy}>
        <span className="send-fill" aria-hidden="true" />
        <span className="send-label">
          <span>{text}</span>
          <span aria-hidden="true">{text}</span>
        </span>
        <svg className="send-icon" viewBox="0 0 32 24" aria-hidden="true">
          <rect x="1.5" y="1.5" width="29" height="21" rx="3" />
          <path className="send-flap" d="M2 3 L16 13 L30 3" />
        </svg>
      </button>
    </Magnet>
  );
}

const foldEase = [0.65, 0, 0.35, 1];

function Page({ form }) {
  return (
    <span className="sheet-page">
      <span className="sheet-hi">Hi Rawda,</span>
      <span className="sheet-subject">{form.subject}</span>
      <span className="sheet-type">{form.type}</span>
      <span className="sheet-text">{form.message}</span>
      <span className="sheet-name">{form.name}</span>
    </span>
  );
}

function Panel({ form, part, fold, delay, lift }) {
  return (
    <motion.span
      className={`sheet-panel sheet-panel-${part}`}
      initial={{ rotateX: 0 }}
      animate={{ rotateX: fold }}
      transition={{ duration: 0.55, delay, ease: foldEase }}
      style={{ z: lift }}
    >
      <span className="sheet-face">
        <Page form={form} />
      </span>
      <span className="sheet-face sheet-back" />
    </motion.span>
  );
}

function Delivery({ step, form }) {
  const folded = step !== "fold" ? true : null;
  return (
    <motion.div
      className="delivery"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-hidden="true"
    >
      <motion.div
        className="delivery-env"
        initial={{ y: 120, opacity: 0 }}
        animate={
          step === "fly"
            ? { y: [0, -30, -80], rotate: [0, -14, 720], scale: [1, 1.08, 0.25], opacity: 1 }
            : { y: 0, rotate: 0, scale: 1, opacity: 1 }
        }
        transition={
          step === "fly"
            ? { duration: 1.2, times: [0, 0.35, 1], ease: [0.45, 0, 0.55, 1] }
            : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ transformPerspective: 900 }}
      >
        <Envelope
          open={step === "fold"}
          letter={
            <span className="sheet-folded" style={{ opacity: folded ? 1 : 0 }}>
              <span>for Rawda</span>
            </span>
          }
        />
        {step === "fold" && (
          <motion.span
            className="sheet"
            initial={{ y: -80, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Panel form={form} part="top" fold={-180} delay={1.25} lift={2} />
            <span className="sheet-panel sheet-panel-middle">
              <span className="sheet-face">
                <Page form={form} />
              </span>
            </span>
            <Panel form={form} part="bottom" fold={180} delay={0.7} lift={1} />
          </motion.span>
        )}
      </motion.div>
      {step === "fly" && (
        <motion.span
          className="delivery-bloom"
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 9, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          <Shape kind="flower" color="var(--milkshake)" className="delivery-bloom-shape" />
        </motion.span>
      )}
    </motion.div>
  );
}

function LetterForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (status === "seal") {
      const timer = setTimeout(() => setStatus("fly"), 2100);
      return () => clearTimeout(timer);
    }
    if (status === "fly") {
      const timer = setTimeout(() => {
        skipCurtain();
        navigate("/thank-you", { state: { sent: true, name: form.name.trim() } });
      }, 1800);
      return () => clearTimeout(timer);
    }
    if (status === "fold") {
      const timer = setTimeout(() => setStatus("seal"), 1950);
      return () => clearTimeout(timer);
    }
  }, [status, navigate, form.name]);

  const delivering = ["fold", "seal", "fly"].includes(status);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending" || delivering) return;
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length) {
      e.currentTarget.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }

    if (e.currentTarget.elements.website.value) {
      setStatus("fold");
      return;
    }

    setStatus("sending");
    try {
      await sendLetter(form);
      setStatus("fold");
    } catch (error) {
      setStatus(error.message === "slow" ? "slow" : "error");
    }
  };

  return (
    <section id="letter-form" className="letter">
      <div className="letter-paper">
        <motion.form
          className="letter-form"
          onSubmit={submit}
          noValidate
          animate={
            delivering
              ? { rotateX: 70, scaleY: 0.25, y: 120, opacity: 0 }
              : { rotateX: 0, scaleY: 1, y: 0, opacity: 1 }
          }
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          style={{ transformPerspective: 1200, transformOrigin: "50% 100%" }}
        >
          <header className="ink-head">
            <span className="letter-script">Hi Rawda,</span>
            <h2 className="letter-heading">Tell me what's on your mind.</h2>
          </header>

          <div className="asks">
            <Question n={1} label="What's your name?" htmlFor="ask-name" error={errors.name}>
              <input
                id="ask-name"
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your full name"
                maxLength={80}
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              <Error name="name" error={errors.name} />
            </Question>

            <Question n={2} label="Where can I reply?" htmlFor="ask-email" error={errors.email}>
              <input
                id="ask-email"
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                placeholder="Your email address"
                maxLength={120}
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              <Error name="email" error={errors.email} />
            </Question>

            <Question n={3} label="What kind of project?" wide>
              <div className="picks" role="radiogroup" aria-label="Project type">
                {types.map((type) => (
                  <label key={type} className={form.type === type ? "pick is-picked" : "pick"}>
                    <input
                      type="radio"
                      name="type"
                      value={type}
                      checked={form.type === type}
                      onChange={change}
                    />
                    {form.type === type && (
                      <motion.span
                        layoutId="pick-mark"
                        className="pick-mark"
                        transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
                      />
                    )}
                    <span className="pick-text">{type}</span>
                  </label>
                ))}
              </div>
            </Question>

            <Question n={4} label="What's it about?" htmlFor="ask-subject" error={errors.subject}>
              <input
                id="ask-subject"
                name="subject"
                value={form.subject}
                onChange={change}
                placeholder="A few words"
                maxLength={120}
                aria-invalid={!!errors.subject}
                aria-describedby={errors.subject ? "subject-error" : undefined}
              />
              <Error name="subject" error={errors.subject} />
            </Question>

            <Question n={5} label="Tell me everything." htmlFor="ask-message" error={errors.message} wide>
              <textarea
                id="ask-message"
                name="message"
                rows={4}
                maxLength={3000}
                value={form.message}
                onChange={change}
                placeholder="Your idea, your question, or just hello…"
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "message-error" : undefined}
              />
              <Error name="message" error={errors.message} />
            </Question>
          </div>

          <input className="letter-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="letter-foot">
            <SendButton busy={status === "sending"} />
            <AnimatePresence>
              {["error", "slow"].includes(status) && (
                <motion.p
                  key="error"
                  className="letter-note letter-note-error"
                  role="alert"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {status === "slow"
                    ? "I got your last letters. Everything you wrote is still here, so please try again in ten minutes."
                    : "Your letter couldn't be sent. Everything you wrote is still here, so please try again."}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.form>

        {createPortal(
          <AnimatePresence>{delivering && <Delivery step={status} form={form} />}</AnimatePresence>,
          document.body,
        )}
      </div>
    </section>
  );
}

export default LetterForm;
