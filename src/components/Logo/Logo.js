import logo from "../../assets/images/logo.png";
import "./Logo.css";

function Logo() {
  return (
    <a href="#home" className="brand">
      <img src={logo} alt="Rawda Ehab" />
    </a>
  );
}

export default Logo;
