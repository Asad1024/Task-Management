"use client";

import React from "react";
import Loader from "./Loader";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  isLoading?: boolean;
  loadingText?: string;
}

export default function Button({
  children,
  variant = "primary",
  isLoading = false,
  className = "",
  loadingText,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    "px-5 py-2.5 rounded-xl font-semibold transition-shadow duration-150 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-3";

  const variantStyles: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-md hover:from-indigo-700 hover:to-blue-600",
    secondary:
      "bg-white text-gray-800 border border-gray-200 shadow-sm hover:shadow-md",
    danger:
      "bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-md hover:from-red-700 hover:to-rose-600",
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <Loader />
          {loadingText ? <span>{loadingText}</span> : null}
        </span>
      ) : (
        children
      )}
    </button>
  );
}

