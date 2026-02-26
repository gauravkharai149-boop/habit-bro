import { memo } from "react";

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

const wrap = (paths) =>
  memo(function Icon({ size = 16, strokeWidth = 2, ...rest }) {
    return (
      <svg {...baseProps} strokeWidth={strokeWidth} width={size} height={size} {...rest}>
        {paths}
      </svg>
    );
  });

const TargetIcon = wrap(
  <>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="1.5" />
  </>
);

const BookIcon = wrap(
  <>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 0 4 23V5.5z" />
    <path d="M8 7h8M8 11h8M8 15h6" />
  </>
);

const DumbbellIcon = wrap(
  <>
    <path d="M3 10v4M6 9v6M18 9v6M21 10v4" />
    <path d="M6 12h12" />
  </>
);

const DropletIcon = wrap(
  <>
    <path d="M12 3s-6 6-6 10a6 6 0 0 0 12 0c0-4-6-10-6-10z" />
  </>
);

const CodeIcon = wrap(
  <>
    <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 6l-4 12" />
  </>
);

const BrainIcon = wrap(
  <>
    <path d="M9 6a3 3 0 0 0-3 3v1a2.5 2.5 0 0 0 0 5V16a3 3 0 0 0 3 3h1" />
    <path d="M15 6a3 3 0 0 1 3 3v1a2.5 2.5 0 0 1 0 5V16a3 3 0 0 1-3 3h-1" />
    <path d="M12 7v10" />
  </>
);

const ClockIcon = wrap(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v6l4 2" />
  </>
);

const AppleIcon = wrap(
  <>
    <path d="M12 7c-2 0-5 1.5-5 5a6 6 0 0 0 5 6 6 6 0 0 0 5-6c0-3.5-3-5-5-5z" />
    <path d="M12 7c0-2 1.5-3 3-3" />
    <path d="M10 4c-1 0-2 .5-2 1.5" />
  </>
);

const LeafIcon = wrap(
  <>
    <path d="M4 14c6 0 10-4 14-10 2 8-2 16-10 16A4 4 0 0 1 4 14z" />
    <path d="M8 16l8-8" />
  </>
);

const NotebookIcon = wrap(
  <>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <path d="M9 3v18M12 8h4M12 12h4M12 16h4" />
  </>
);

const MusicIcon = wrap(
  <>
    <path d="M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" />
    <path d="M20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" />
    <path d="M9 18V6l11-2v12" />
  </>
);

const FootprintIcon = wrap(
  <>
    <ellipse cx="9" cy="14" rx="3" ry="5" />
    <circle cx="7" cy="7" r="1" />
    <circle cx="9" cy="6" r="1" />
    <circle cx="11" cy="7" r="1" />
    <circle cx="13" cy="9" r="1" />
  </>
);

const habitIconMap = {
  target: TargetIcon,
  "book-open": BookIcon,
  dumbbell: DumbbellIcon,
  droplets: DropletIcon,
  code: CodeIcon,
  brain: BrainIcon,
  "clock-3": ClockIcon,
  apple: AppleIcon,
  leaf: LeafIcon,
  notebook: NotebookIcon,
  "music-2": MusicIcon,
  footprints: FootprintIcon
};

export const getHabitIcon = (key) => habitIconMap[key] || TargetIcon;

export default habitIconMap;
