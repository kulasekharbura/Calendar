import React from "react";
import { format } from "date-fns";
import { Moon, Sun } from "lucide-react";

// 1. Import your local images from the assets folder
// Note: Ensure the file extensions (.png or .jpg) match exactly what you saved!
import heroLight from "../assets/hero-light.avif";
import heroDark from "../assets/hero-dark.avif";

const HeroSection = ({ currentMonth, theme, setTheme }) => {
  const isDark = theme === "dark";

  // 2. Swap the image using your local imported variables
  const heroImgUrl = isDark ? heroDark : heroLight;

  return (
    <div className="hero-section">
      {/* Animated Toggle Switch */}
      <label
        className="theme-switch"
        title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
      >
        <input
          type="checkbox"
          checked={isDark}
          onChange={() => setTheme(isDark ? "light" : "dark")}
        />
        <span className="slider">
          <Sun className="icon-light" size={14} />
          <Moon className="icon-dark" size={14} />
        </span>
      </label>

      <div className="hero-image-container">
        <img src={heroImgUrl} alt="Calendar Hero" className="hero-image" />
      </div>
      <div className="hero-overlay">
        <h2 className="hero-year">{format(currentMonth, "yyyy")}</h2>
        <h1 className="hero-month">{format(currentMonth, "MMMM")}</h1>
      </div>
    </div>
  );
};

export default HeroSection;
