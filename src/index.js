import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { loadContent } from "./data/content";

const root = ReactDOM.createRoot(document.getElementById("root"));

loadContent().then(() => {
  const App = require("./App").default;
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  );
});
