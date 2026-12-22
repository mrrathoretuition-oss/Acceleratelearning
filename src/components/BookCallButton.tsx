"use client";

import ConsultButton from "./ConsultButton";

/** "Book a Call" buttons across the programme pages: same Calendly booking route as every consultation button. */
export default function BookCallButton({ className = "btn btn-outline", location = "book-a-call" }: { className?: string; location?: string }) {
  return <ConsultButton location={location} label="Book a Call" className={className} icon={false} />;
}
