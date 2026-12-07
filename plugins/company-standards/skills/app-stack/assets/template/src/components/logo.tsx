// Company logo: "KJ" monogram. `variant="light"` is for dark backgrounds (header), "dark" for light ones.
export function Logo({ variant = "light", size = 32 }: { variant?: "light" | "dark"; size?: number }) {
  const tile = variant === "light" ? "#ffffff" : "#13315c";
  const letters = variant === "light" ? "#13315c" : "#ffffff";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="KJ logo">
      <rect width="64" height="64" rx="12" fill={tile} />
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, 'Segoe UI', Roboto, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="-1"
        fill={letters}
      >
        KJ
      </text>
    </svg>
  );
}
