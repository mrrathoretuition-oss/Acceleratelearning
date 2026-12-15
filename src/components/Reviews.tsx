"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { reviewsNote, trustpilot, type Review } from "@/config/reviews";

const fmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

/** Genuine Trustpilot reviews, quoted word for word. Renders nothing if there are none. */
export default function Reviews({ items, heading }: { items: Review[]; heading: string }) {
  if (!items.length) return null;
  return (
    <section className="reviews" aria-label={heading}>
      <div className="reviews-head">
        <h2 className="h-sm">{heading}</h2>
        <a className="tp-summary" href={trustpilot.url} target="_blank" rel="noopener noreferrer">
          <Stars n={Math.round(trustpilot.trustScore)} /> TrustScore {trustpilot.trustScore} · {trustpilot.reviewCount} reviews on Trustpilot
        </a>
      </div>
      <div className="review-row">
        {items.map((r) => <ReviewCard key={r.name + r.date} r={r} />)}
      </div>
      <p className="small-print">{reviewsNote}</p>
    </section>
  );
}

function ReviewCard({ r }: { r: Review }) {
  const [open, setOpen] = useState(false);
  const long = r.text.length > 260;
  return (
    <figure className="review">
      <Stars n={r.rating} />
      <p className="review-title">{r.title}</p>
      <blockquote className={long && !open ? "clamped" : ""}>
        {r.text.split("\n\n").map((para, i) => <p key={i}>{para}</p>)}
      </blockquote>
      {long && (
        <button className="linkish review-more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? "Show less" : "Read full review"}
        </button>
      )}
      <figcaption>
        <strong>{r.name}</strong>
        <span>{fmt.format(new Date(r.date))} · Trustpilot</span>
      </figcaption>
    </figure>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="stars" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={16} aria-hidden="true" className={i <= n ? "on" : ""} />
      ))}
    </span>
  );
}
