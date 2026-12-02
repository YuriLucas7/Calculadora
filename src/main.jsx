import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/base.css";
import "./styles/calculator.css";
import "./styles/layout.css";
import "./styles/hunter.css";
import PlatformApp from "./PlatformApp";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PlatformApp />
  </React.StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js");
  });
}
