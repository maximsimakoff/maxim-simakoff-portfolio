"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()}>
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M5 6V2h10v4M5 14H2V6h16v8h-3M5 11h10v7H5zM14 8.5h1.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      Print / Save PDF
    </button>
  );
}
