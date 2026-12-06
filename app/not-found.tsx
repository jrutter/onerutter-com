import Link from "next/link";
import { notesUrl } from "@/lib/site";

export default function NotFound() {
  return (
    <main id="content">
      <div className="wrap">
        <p className="kicker">404</p>
        <h1 className="title">That page isn&apos;t here.</h1>
        <p className="deck">The link is old, or that page was never here.</p>
        <p className="hero-links">
          <Link href="/">→ Home</Link>
          <a href={notesUrl} target="_blank" rel="noopener noreferrer" aria-label="Notes, opens in a new tab">
            → Notes
          </a>
        </p>
      </div>
    </main>
  );
}
