import React from "react";

const colorThemes = {
  blue: {
    gradient: "bg-gradient-to-br from-blue-500 to-blue-700",
    shadow: "shadow-blue-500/30",
    iconBg: "bg-blue-600/30",
    border: "border-blue-400/30"
  },
  yellow: {
    gradient: "bg-gradient-to-br from-yellow-400 to-yellow-600",
    shadow: "shadow-yellow-500/30",
    iconBg: "bg-yellow-500/30",
    border: "border-yellow-400/30"
  },
  green: {
    gradient: "bg-gradient-to-br from-green-500 to-green-700",
    shadow: "shadow-green-500/30",
    iconBg: "bg-green-600/30",
    border: "border-green-400/30"
  },
  red: {
    gradient: "bg-gradient-to-br from-red-500 to-red-700",
    shadow: "shadow-red-500/30",
    iconBg: "bg-red-600/30",
    border: "border-red-400/30"
  },
  default: {
    gradient: "bg-gradient-to-br from-gray-700 to-gray-900",
    shadow: "shadow-gray-500/30",
    iconBg: "bg-gray-600/30",
    border: "border-gray-400/30"
  }
};

export function StatCard({
  title,
  value,
  icon,
  colorTheme = "blue",
  badge = null,
  tooltip = null
}) {
  const theme = colorThemes[colorTheme] || colorThemes.default;
  return (
    <div
      className={`relative rounded-xl p-5 flex flex-col sm:flex-row items-center gap-3 sm:gap-5 min-h-[110px] w-full max-w-md mx-auto 
        ${theme.gradient} ${theme.shadow} ${theme.border} border transition-transform duration-200 hover:scale-105 hover:shadow-2xl 
        bg-white/30 backdrop-blur-md bg-clip-padding group cursor-pointer`}
      tabIndex={0}
    >
      {/* Tooltip */}
      {tooltip && (
        <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-200 pointer-events-none">
          <span className="text-xs px-2 py-1 rounded bg-black/80 text-white shadow-lg">{tooltip}</span>
        </div>
      )}
      {/* Badge */}
      {badge && (
        <span className="absolute top-2 left-2 bg-white/80 text-xs text-gray-800 font-semibold px-2 py-0.5 rounded-full shadow">
          {badge}
        </span>
      )}
      {/* Icon */}
      <div className={`flex items-center justify-center w-16 h-16 rounded-full ${theme.iconBg} shadow-inner mr-0 sm:mr-2 transition-transform duration-300 group-hover:animate-bounce`}>
        {icon && <span className="text-4xl drop-shadow-lg">{icon}</span>}
      </div>
      {/* Text */}
      <div className="flex flex-col items-center sm:items-start justify-center flex-1">
        <div className="text-xs font-medium opacity-80 tracking-wide mb-1 uppercase whitespace-nowrap">
          {title}
        </div>
        <div className="text-3xl font-extrabold tracking-tight leading-tight drop-shadow">
          {value}
        </div>
      </div>
    </div>
  );
} 