/* Tiny inline SVG icon set (presentation only, no dependency).
   All icons inherit currentColor and are decorative unless given a title. */
function base(props, children) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconGrid = (p) => base(p, (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>));
export const IconUpload = (p) => base(p, (<><path d="M12 16V4" /><path d="m6 10 6-6 6 6" /><path d="M4 20h16" /></>));
export const IconHistory = (p) => base(p, (<><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 3" /></>));
export const IconInfo = (p) => base(p, (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="8" r="0.5" fill="currentColor" /></>));
export const IconFile = (p) => base(p, (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6" /></>));
export const IconChart = (p) => base(p, (<><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M2 20h20" /></>));
export const IconCpu = (p) => base(p, (<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>));
export const IconCheck = (p) => base(p, (<><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5.5" /></>));
export const IconWarn = (p) => base(p, (<><path d="M12 3 2 21h20z" /><path d="M12 10v5" /><circle cx="12" cy="18" r="0.5" fill="currentColor" /></>));
export const IconShield = (p) => base(p, (<><path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z" /><path d="m9 12 2 2 4-4" /></>));
export const IconChevrons = ({ collapsed, ...p }) =>
  base(p, collapsed ? (<><path d="m9 6 6 6-6 6" /><path d="m14 6 6 6-6 6" /></>) : (<><path d="m15 6-6 6 6 6" /><path d="m10 6-6 6 6 6" /></>));
export const IconWave = (p) => base(p, (<><path d="M2 12c2.5 0 2.5-6 5-6s2.5 12 5 12 2.5-12 5-12 2.5 6 5 6" /></>));
