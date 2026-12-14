import Image from "next/image";

/**
 * Official ShiftCode logos. These are the approved image files from
 * web/logoSHIFTCODE/, trimmed of transparent padding by scripts/build-brand-assets.mjs.
 * Never redraw or recolour them; pick the variant that matches the surface.
 */
const LOGOS = {
  company: {
    dark: { src: "/brand/shiftcode-logo-on-dark.png", width: 1643, height: 309 },
    light: { src: "/brand/shiftcode-logo-on-light.png", width: 1643, height: 309 },
    alt: "ShiftCode",
  },
  academy: {
    dark: { src: "/brand/shiftcode-academy-logo-on-dark.png", width: 2278, height: 309 },
    light: { src: "/brand/shiftcode-academy-logo-on-light.png", width: 2278, height: 309 },
    alt: "ShiftCode Academy",
  },
} as const;

export function Logo({
  brand = "company",
  surface = "dark",
  height = 28,
  priority,
  className = "",
  decorative,
}: {
  brand?: keyof typeof LOGOS;
  /** The background the logo sits on. */
  surface?: "dark" | "light";
  /** Rendered height in px; width follows the original aspect ratio. */
  height?: number;
  priority?: boolean;
  className?: string;
  /** Use when an adjacent label already names the link (avoids double announcement). */
  decorative?: boolean;
}) {
  const logo = LOGOS[brand];
  const file = logo[surface];
  const width = Math.round((file.width / file.height) * height);
  return (
    <Image
      src={file.src}
      width={width}
      height={height}
      alt={decorative ? "" : logo.alt}
      // Above-the-fold logos load eagerly; fixed size → simple 1x/2x srcset (no sizes).
      loading={priority ? "eager" : "lazy"}
      className={`block h-auto max-w-full ${className}`}
      style={{ width, height: "auto" }}
    />
  );
}

/** The standalone symbol, cropped unaltered from the official company logo. */
export function LogoSymbol({ size = 32, className = "" }: { size?: number; className?: string }) {
  const height = Math.round(size * (309 / 365));
  return (
    <Image
      src="/brand/shiftcode-symbol.png"
      width={size}
      height={height}
      alt=""
      loading="eager"
      className={`block ${className}`}
      style={{ width: size, height: "auto" }}
    />
  );
}
