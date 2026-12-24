export default function Logo({ className = "h-8 w-8" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#2563EB" />
      <circle cx="18" cy="18" r="9" stroke="#FFFFFF" strokeWidth="2.2" strokeOpacity="0.9" />
      <circle cx="18" cy="18" r="3" fill="#FFFFFF" />
      <circle cx="25.5" cy="12.5" r="2.6" fill="#93C5FD" />
    </svg>
  );
}
