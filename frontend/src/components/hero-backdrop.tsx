import { EcosystemField } from "./ecosystem-field";

/**
 * Cinematic hero background, layered back to front:
 *  1. Dark navy field with a soft glow behind the core
 *  2. Live "intelligence ecosystem": core, five disciplines, energy streams (canvas)
 *  3. Navy scrim (from the left on desktop, from the bottom on mobile)
 *  4. Localised blur behind the text column only
 *  5. Fade into the next section
 * Everything is decorative; the text above it is never blurred or delayed.
 */
export function HeroBackdrop() {
  return (
    // Mobile: the visual occupies the first screenful only (the hero text runs longer),
    // so its focal point stays at the top instead of drifting behind the copy.
    <div aria-hidden className="hero-exit-media absolute inset-x-0 top-0 -z-10 h-[100svh] overflow-hidden bg-navy md:inset-y-0 md:h-auto">
      {/* Clean dark field with a soft green glow behind the core (the ecosystem draws everything else). */}
      <div className="hero-field absolute inset-0" />
      {/* md+: the live canvas covers only the right 53%, and the blur only the left 47%,
          so the animation never forces the blur to be recomputed. */}
      {/* The left edge is feathered so nothing is ever cut hard against the text column. */}
      <EcosystemField className="absolute inset-y-0 left-0 h-full w-full md:left-[47%] md:w-[53%] md:[-webkit-mask-image:linear-gradient(90deg,transparent,#000_48px)] md:[mask-image:linear-gradient(90deg,transparent,#000_48px)]" />
      <div className="hero-scrim absolute inset-0" />
      <div className="hero-blur absolute inset-y-0 left-0 w-full md:w-[47%]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-navy" />
    </div>
  );
}
