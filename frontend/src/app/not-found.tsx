import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="pt-[calc(var(--header-h)+clamp(64px,10vw,160px))] pb-32">
      <div className="container-site">
        <div className="text-h3 font-normal" aria-hidden>
          <p className="diff-line">
            <span className="diff-gutter text-coral">−</span>
            <span className="text-fg-muted line-through decoration-coral">This page</span>
          </p>
        </div>
        <h1 className="text-display-l mt-4">Nothing here (404).</h1>
        <p className="text-lead mt-6 max-w-[44ch] text-fg-muted">
          The page may have moved during our redesign. Try the work, or start from the homepage.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/">Home</Button>
          <Button href="/work" variant="secondary">
            See the work
          </Button>
        </div>
      </div>
    </section>
  );
}
