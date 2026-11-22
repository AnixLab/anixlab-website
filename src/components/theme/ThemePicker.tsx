"use client";

import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import { getCookieDomain } from "@/lib/ecosystem";

const colors = [
  { value: "#482dff", label: "Indigo" },
  { value: "#D32F2F", label: "Red" },
  { value: "#00796B", label: "Teal" },
  { value: "#1565C0", label: "Blue" },
  { value: "#FFC107", label: "Amber" },
  { value: "#C2185B", label: "Pink" },
  { value: "#E64A19", label: "Deep orange" },
  { value: "#455A64", label: "Blue grey" },
  { value: "#5D4037", label: "Brown" },
  { value: "#7B1FA2", label: "Purple" },
  { value: "#283593", label: "Dark indigo" },
];

const modeButtonClass =
  "rounded-md border-2 border-transparent px-2 py-1 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-theme-450 hover:border-dotted";

export default function ThemePicker({ className = "" }: { className?: string }) {
  const [showSystemButton, setShowSystemButton] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const setCookie = (name: string, value: string) => {
    const domain = getCookieDomain();
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${
      60 * 60 * 24 * 365 * 2
    }${domain ? `; domain=${domain}` : ""}`;
  };

  useEffect(() => {
    if ("matchMedia" in window) setShowSystemButton(true);
  }, []);

  const setMetaThemeColor = (mode: string) => {
    const themeColor =
      mode === "dark"
        ? "#1d1d1d"
        : getComputedStyle(document.documentElement).getPropertyValue("--themeC")?.trim() || "#fffdfc";

    let themeMeta = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
    if (!themeMeta) {
      themeMeta = document.createElement("meta");
      themeMeta.name = "theme-color";
      document.head.appendChild(themeMeta);
    }
    themeMeta.setAttribute("content", themeColor);
  };

  const setMode = (m: "light" | "dark" | "system") => {
    localStorage.setItem("themeMode", m);
    setCookie("themeMode", m);

    let mode = m;
    if (m === "system") {
      mode = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    document.documentElement.classList.toggle("dark", mode === "dark");
    document.documentElement.classList.toggle("system", m === "system");
    setMetaThemeColor(mode);
  };

  const setThemeColor = (index: number) => {
    const colorClass = `theme${index}`;
    document.documentElement.classList.remove(
      ...(document.documentElement.className.match(/theme\d+/g) ?? []),
    );
    document.documentElement.classList.add(colorClass);

    localStorage.setItem("themeColor", colorClass);
    setCookie("themeColor", colorClass);
    setMetaThemeColor("light");
  };

  return (
    <div className={twMerge("flex flex-col gap-3", className)}>
      <div className="flex justify-center gap-2 flex-wrap">
        {(["light", "dark"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setMode(mode)}
            className={twMerge(
              modeButtonClass,
              mode === "light"
                ? "not-dark:not-[.system_*]:border-theme-450"
                : "dark:not-[.system_*]:border-theme-450",
            )}
          >
            {mode === "light" ? "Light" : "Dark"}
          </button>
        ))}
        {showSystemButton && (
          <button
            type="button"
            onClick={() => setMode("system")}
            className={twMerge(modeButtonClass, "in-[.system]:border-theme-450")}
          >
            System
          </button>
        )}
      </div>

      <button
        type="button"
        aria-expanded={paletteOpen}
        aria-controls="theme-color-palette"
        onClick={() => setPaletteOpen((open) => !open)}
        className={twMerge(modeButtonClass, "mx-auto")}
      >
        Color palette
      </button>

      <div
        id="theme-color-palette"
        aria-hidden={!paletteOpen}
        className={twMerge(
          "w-full flex flex-wrap justify-center gap-2 overflow-hidden transition-all duration-300",
          paletteOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        {colors.map((color, index) => (
          <button
            key={color.label}
            type="button"
            tabIndex={paletteOpen ? 0 : -1}
            aria-label={`Use ${color.label} color theme`}
            onClick={() => setThemeColor(index)}
            style={{ backgroundColor: color.value }}
            className="inline-block w-4 h-4 rounded-full ring-3 ring-transparent ring-offset-3 ring-offset-transparent focus-visible:outline-hidden focus-visible:ring-theme-450 cursor-pointer hover:scale-110 transition-all duration-300"
          />
        ))}
      </div>
    </div>
  );
}
