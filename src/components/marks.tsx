export const monogramPath = "M0 31 23 1v16L12 31zm23-11 7-9 5 8-9 10-3-5zM36 17 53 1v30H42V15l-6 7z";

export function Monogram() {
  return (
    <svg viewBox="0 0 54 32" width="48" height="30" fill="currentColor" aria-hidden="true">
      <path d={monogramPath} />
    </svg>
  );
}

export function Arrow({ angle = -45, size = 18 }: { angle?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 12h17m-7-7 7 7-7 7" transform={`rotate(${angle} 12 12)`} />
    </svg>
  );
}

export function SocialIcon({ name }: { name: string }) {
  if (name === "GitHub") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.22.7-3.9-1.37-3.9-1.37-.53-1.35-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.71 1.26 3.38.97.1-.75.4-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.07 0 0 .98-.32 3.19 1.19a11.1 11.1 0 0 1 5.8 0c2.22-1.51 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.07a4.5 4.5 0 0 1 1.2 3.12c0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.16c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
      </svg>
    );
  }
  if (name === "LinkedIn") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path fillRule="evenodd" d="M2.4.5h19.2a1.9 1.9 0 0 1 1.9 1.9v19.2a1.9 1.9 0 0 1-1.9 1.9H2.4a1.9 1.9 0 0 1-1.9-1.9V2.4C.5 1.35 1.35.5 2.4.5Zm1.4 8.7v11h3.45v-11Zm1.73-5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm4.03 5.5v11h3.43v-5.44c0-1.44.27-2.83 2.07-2.83 1.76 0 1.78 1.65 1.78 2.92v5.35h3.43v-6.04c0-2.97-.64-5.23-4.1-5.23-1.66 0-2.77.92-3.23 1.8h-.05V9.2Z" />
      </svg>
    );
  }
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4.5" width="20" height="15" rx="2.5" />
      <path d="m3 6 9 7 9-7" />
    </svg>
  );
}
