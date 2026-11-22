// /utils/ToastProvider.js
"use client";

import { useEffect, useState } from "react";
import { ToastContainer, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastProvider() {
  // Fixed defaults on the server and first client render avoid hydration drift.
  const [position, setPosition] = useState<"top-center" | "bottom-right">("bottom-right");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const update = () => {
      setPosition(window.innerWidth <= 768 ? "top-center" : "bottom-right");

      const stored = localStorage.getItem("themeMode");
      const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
      setTheme((stored === "system" ? prefersDark : stored === "dark") ? "dark" : "light");
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <ToastContainer
      position={position}
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={theme}
      transition={Bounce}
    />
  );
}
