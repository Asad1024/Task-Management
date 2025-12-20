import React from "react";

export default function Loader() {
  return (
    <div className="flex items-center justify-center">
      <div
        className="w-6 h-6 border-4 border-gray-200 border-t-indigo-600 rounded-full animate-spin"
        aria-hidden="true"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
