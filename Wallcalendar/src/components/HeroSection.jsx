import React from "react";
import { format } from "date-fns";

const HeroSection = ({ currentMonth }) => {
  return (
    <div className="hero-section">
      <div className="hero-image-container">
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1200"
          alt="Mountain Landscape"
          className="hero-image"
        />
      </div>
      <div className="hero-overlay">
        <h2 className="hero-year">{format(currentMonth, "yyyy")}</h2>
        <h1 className="hero-month">{format(currentMonth, "MMMM")}</h1>
      </div>
    </div>
  );
};

export default HeroSection;
