import { useState } from "react";
import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import Stretch from "../../components/Stretch/Stretch";
import profile from "../../data/profile";
import "./Contact.css";

const types = [
  "UI/UX Design",
  "Web Design",
  "Front-End Development",
  "Visual Identity",
  "3D Design",
  "Something else",
];

const rise = (delay) => ({
  initial: { y: 120, opacity: 0, rotate: delay ? 2 : -2 },
  whileInView: { y: 0, opacity: 1, rotate: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] },
});

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", type: types[0], subject: "", details: "" });
  const [sent, setSent] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const body = `Name: ${form.name}\nEmail: ${form.email}\nProject type: ${form.type}\n\n${form.details}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section id="contact" className="contact">
      <motion.div className="contact-panel contact-cream" {...rise(0)}>
        <Stretch
          as="h2"
          text="Thoughtful Design, Creative Thinking & Digital Experiences That Make a Difference."
        />
        <p>
          I bring together creativity, design, and technology to create meaningful experiences with a strong
          visual identity.
        </p>
        <Pill text="Let's Work Together" href="#contact-form" arrow="↓" color="pink" />
      </motion.div>

      <motion.div className="contact-panel contact-pink" {...rise(0.15)}>
        <Stretch as="h2" text="Have Something in Mind? Let's Create It Together." />
        <p>I'm always excited to explore new ideas, creative collaborations, and meaningful projects.</p>

        <form id="contact-form" className="contact-form" onSubmit={submit}>
          <label>
            Full Name
            <input name="name" value={form.name} onChange={change} required autoComplete="name" />
          </label>
          <label>
            Email Address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              autoComplete="email"
            />
          </label>
          <label>
            Project Type
            <select name="type" value={form.type} onChange={change}>
              {types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <input name="subject" value={form.subject} onChange={change} required />
          </label>
          <label className="contact-wide">
            Project Details
            <textarea name="details" rows="4" value={form.details} onChange={change} required />
          </label>
          <Pill
            text={sent ? "Opening your email app…" : "Let's Start a Project"}
            type="submit"
            arrow="↗"
            color="dark"
            className="contact-wide contact-send"
          />
        </form>
      </motion.div>
    </section>
  );
}

export default Contact;
