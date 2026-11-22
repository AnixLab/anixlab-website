import type { IconType } from "react-icons";

interface InlineIconProps {
  icon: IconType;
  /** Accessible name for meaningful icons; omit for decorative ones. */
  label?: string;
  className?: string;
}

/** Renders a react-icons glyph inline with surrounding text. */
export default function InlineIcon({ icon: Icon, label, className = "" }: InlineIconProps) {
  return (
    <Icon
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={`inline-block size-[1.1em] shrink-0 align-[-0.15em] ${className}`}
    />
  );
}
