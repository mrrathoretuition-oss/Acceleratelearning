import { resultsNote, type Result } from "@/config/results";

/** Real results screenshots with personal details blurred. Renders nothing if there are none. */
export default function Results({ items, heading }: { items: Result[]; heading: string }) {
  if (!items.length) return null;
  return (
    <section className="results" aria-label={heading}>
      <h2 className="h-sm">{heading}</h2>
      <div className="result-row">
        {items.map((r) => (
          <figure key={r.image} className="result">
            <a href={r.image} target="_blank" rel="noopener noreferrer" aria-label={`Open full image: ${r.alt}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt={r.alt} width={r.width} height={r.height} loading="lazy" />
            </a>
            <figcaption>
              <strong>{r.headline}</strong>
              <span>{r.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="small-print">{resultsNote}</p>
    </section>
  );
}
