import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import Cabinet from "../../sections/Categories/Cabinet";
import Ending from "../../sections/Categories/Ending";

function Categories() {
  const lenis = useSmoothScroll();

  return (
    <main className="categories-page">
      <Curtain />
      <Navbar lenis={lenis} />
      <Cabinet />
      <Ending />
      <Footer />
    </main>
  );
}

export default Categories;
