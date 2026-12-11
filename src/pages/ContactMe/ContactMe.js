import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import Opening from "../../sections/ContactMe/Opening";
import LetterForm from "../../sections/ContactMe/LetterForm";
import Reach from "../../sections/ContactMe/Reach";
import Goodbye from "../../sections/ContactMe/Goodbye";

function ContactMe() {
  const lenis = useSmoothScroll();

  const write = (e) => {
    e.preventDefault();
    const form = document.getElementById("letter-form");
    if (lenis.current) lenis.current.scrollTo(form, { duration: 1.6 });
    else form.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => form.querySelector("input")?.focus({ preventScroll: true }), 1700);
  };

  return (
    <main id="contact-me" className="contact-page">
      <Curtain />
      <Navbar lenis={lenis} />
      <Opening onWrite={write} />
      <LetterForm />
      <Reach />
      <Goodbye onWrite={write} />
      <Footer />
    </main>
  );
}

export default ContactMe;
