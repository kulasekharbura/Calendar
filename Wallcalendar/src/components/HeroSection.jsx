import React from "react";
import { format } from "date-fns";
import { Moon, Sun } from "lucide-react";

const HeroSection = ({ currentMonth, theme, setTheme }) => {
  const isDark = theme === "dark";

  // Swap the image based on the active theme
  const heroImgUrl = isDark
    ? "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=1200" // New working Dark Red/Orange Mountains
    : "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1200"; // Light Blue Snowy Mountains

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
