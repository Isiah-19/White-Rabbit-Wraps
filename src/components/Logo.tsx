import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  theme?: "dark" | "light";
}

export default function WhiteRabbitLogo({ className = "h-11 w-11", showText = true, theme = "dark" }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0 select-none">
        {/* Soft atmospheric backlight using brand colors */}
        <div className="absolute inset-0 bg-[#29A195]/20 rounded-full blur-md"></div>
        
        {/* Gradient Circle matching the uploaded image */}
        <div 
          className={`${className} rounded-full flex items-center justify-center shadow-md border border-white/10 transition-transform hover:scale-105 duration-300`}
          style={{
            background: "linear-gradient(135deg, #29A195 0%, #6F109E 100%)",
            padding: "18%"
          }}
        >
          {/* Solid White Rabbit Silhouette (Facing Left) */}
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full text-white"
          >
            {/* Ears */}
            <path
              d="M45.1 36.2C41.2 26.5 44.5 12.8 45.4 7.5C45.6 6.1 47.4 5.4 48.4 6.5C52.2 11.2 50.8 22.1 47.5 32.2c-.3 1-.8 2-1.4 2.8-.2.2-.6.4-1 .2z"
              fill="currentColor"
            />
            <path
              d="M50.2 38.5C48.5 29.8 53.2 16.5 55.4 11.5C56.1 10.1 58.1 10.1 58.8 11.5C61.5 16.8 58.8 26.5 53.5 35.8c-.4.8-1 1.5-1.8 2-.6.5-1.2.2-1.5-.3z"
              fill="currentColor"
            />
            {/* Body, Head & Tail */}
            <path
              d="M48.2 38.5c-4.2.2-8.5 2.1-11.2 5.5-2.8 3.5-3.8 8.1-3.1 12.6c.5 3.5-1 6.8-3.8 9-2.5 2-2.1 5.8 1 7.2c2.5 1.1 5.4.5 7.2-1.5c1.8-2 4.5-2.8 7.1-2.2c4.2.9 8.5-1.2 10.1-5.2c1.2-3 3.8-5.1 7.1-5.5c4.5-.5 7.2-4.5 6.1-8.8c-.8-3.1.2-6.5 2.5-8.8c2.8-2.8 1.8-7.5-2.2-8.8c-2.8-.9-5.1-.2-7.1 1.8c-2 2-4.8 2.8-7.5 2.2c-2.1-.5-4.2-.2-6.3.5z"
              fill="currentColor"
            />
            {/* Extra paws and back details for organic look */}
            <path
              d="M40.5 71.5c.5.8 1.5 1.2 2.5 1.2h10c1.5 0 2.5-1 2.5-2.5s-1-2.5-2.5-2.5h-10c-1.5 0-2.5 1-2.5 2.5c0 .5.2 1 .5 1.3z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`font-display font-black text-lg tracking-wider leading-none transition-colors duration-300 ${
            theme === "light" ? "text-neutral-900" : "text-white"
          }`}>
            WHITE RABBIT <span className="text-[#29A195]">WRAPS</span>
          </span>
          <p className="text-[9px] text-neutral-400 font-mono tracking-widest uppercase mt-0.5 font-bold">
            Premium Restyling Studio
          </p>
        </div>
      )}
    </div>
  );
}
