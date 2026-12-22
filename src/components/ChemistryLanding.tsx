"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Atom, BookOpenCheck, CalendarDays, CheckCircle2, ChevronDown, Clock, FlaskConical, GraduationCap,
  LineChart, MessageCircle, PenLine, ShieldCheck, Target, Users, Video,
} from "lucide-react";
import { getProgramme } from "@/config/programmes";
import { reviewsFor } from "@/config/reviews";
import { resultsFor } from "@/config/results";
import { site } from "@/config/site";
import { track } from "@/lib/tracking";
import ConsultButton from "./ConsultButton";
import CookieSettingsLink from "./CookieSettingsLink";
import PrivacyLink from "./PrivacyLink";
import Results from "./Results";
import Reviews from "./Reviews";

const chem = getProgramme("alevel-chemistry")!;
const boards = chem.registration.examBoards.filter((b) => b === "AQA" || b === "OCR A");

const challenges = [
  {
    Icon: Atom,
    title: "Understanding difficult concepts",
    problem: "Topics such as equilibria, energetics and reaction mechanisms can feel abstract.",
    help: "Concepts are taught step by step in a small live group, where students can ask questions as they go.",
  },
  {
    Icon: Target,
    title: "Applying knowledge",
    problem: "Students often know the content but struggle when a question presents it in an unfamiliar way.",
    help: "Each topic moves from understanding to application, through guided practice with carefully selected exam-style questions.",
  },
  {
    Icon: PenLine,
    title: "Exam-question technique",
    problem: "Marks are lost through unclear working, misread questions and answers that miss the point.",
    help: "Examination technique is built into the programme, with a dedicated focus in May on refining examination performance.",
  },
  {
    Icon: BookOpenCheck,
    title: "Extended written answers",
    problem: "Longer explanations demand precise chemical language and a clear structure.",
    help: "Students practise constructing high-quality extended responses, and their work is reviewed so they know what to improve.",
  },
  {
    Icon: ShieldCheck,
    title: "Examination confidence",
    problem: "Gaps that build up over the course can undermine confidence before the exams.",
    help: "A baseline assessment, regular progress checks and a final review stage help close gaps before the summer.",
  },
];

const includes = [
  { Icon: Clock, title: "Weekly 60-minute live lesson", text: "One live online Chemistry lesson every week, January to June 2027." },
  { Icon: Users, title: "Maximum eight students", text: "Small groups, so every student can ask questions and get guidance." },
  { Icon: FlaskConical, title: "Specialist Chemistry teaching", text: "Focused on subject understanding, chemical reasoning and applying knowledge." },
  { Icon: LineChart, title: "Structured progress", text: "A baseline assessment, regular progress monitoring, parent updates and a final review." },
];

const consultCovers = [
  "Your child's current position in Chemistry",
  "Their exam board (AQA or OCR A)",
  "The academic challenges they're facing",
  "How the programme works",
  "Timetable and fees",
  "Whether the programme is right for your child",
];

const steps = [
  { title: "Book a free consultation", text: "Choose a time that suits you in Sundeep's calendar." },
  { title: "Discuss your child's position and goals", text: "Where they are now in Chemistry, their exam board and what they are aiming for." },
  { title: "Check the programme is suitable", text: "We'll be honest about whether the programme is the right fit." },
  { title: "Timetable, group availability and fees", text: "Sundeep explains when groups run, where places are available and what the programme costs." },
  { title: "Enrol if we both agree", text: "If the programme is right for your child and a place is available, we confirm enrolment." },
];

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "Who is the programme suitable for?",
    a: "Year 12 and Year 13 students studying AQA or OCR A A-level Chemistry who are aiming for A or A* grades. Content is pitched to each group's stage of the course.",
  },
  {
    q: "Which exam boards are supported?",
    a: "AQA and OCR A. The two specifications share a lot of chemistry but are organised and examined differently, so students work to the content and question styles of their own board. We'll talk through how this works for your child at the consultation.",
  },
  { q: "How many students are in each group?", a: "A maximum of eight." },
  { q: "How often are lessons, and how long are they?", a: "One 60-minute lesson per week, from January to June 2027." },
  { q: "How are lessons delivered?", a: "Live and online, so your child joins from home and can ask questions during the lesson." },
  {
    q: "What does the programme cost?",
    a: "Fees haven't been published yet. Sundeep will explain them during your free consultation. No payment is needed to book a consultation.",
  },
  { q: "Is the consultation really free?", a: "Yes. It's a free conversation with Sundeep, the founder of Accelerate Learning, with no obligation to enrol." },
  {
    q: "Does booking a consultation guarantee a place?",
    a: "No. Places are offered after the consultation, if the programme is suitable for your child and a place is available in a group.",
  },
  {
    q: "How do I arrange a consultation?",
    a: (
      <>
        Use any &ldquo;Book your free consultation&rdquo; button to choose a time in Sundeep&apos;s calendar. You can also email{" "}
        <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> or call <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a>.
      </>
    ),
  },
];

export default function ChemistryLanding({ hostBadge = false }: { hostBadge?: boolean }) {
  const heroRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);

  // Landing page view (sent only if the visitor has accepted measurement cookies).
  useEffect(() => {
    const send = () => track("landing_page_view", { page: "a-level-chemistry" }, "ViewContent");
    send();
    window.addEventListener("al:measurement-ready", send, { once: true });
    return () => window.removeEventListener("al:measurement-ready", send);
  }, []);

  // Show the sticky mobile booking bar once the hero button has scrolled away.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting), { rootMargin: "-40% 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const f = site.founder;

  return (
    <div className="lp" style={{ "--accent": chem.accent, "--accent-ink": chem.accentInk } as React.CSSProperties}>
      <header className="lp-top">
        <div className="wrap lp-top-inner">
          <Link href="/" className="lp-logo" aria-label="Accelerate Learning home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.provider.logo} alt={site.provider.logoAlt} width={56} height={56} />
          </Link>
          <nav className="lp-nav" aria-label="Page">
            <a href="#programme">Programme</a>
            <a href="#founder">Founder</a>
            <a href="#results">Results</a>
            <a href="#faq">FAQ</a>
            <Link href="/">All programmes</Link>
          </nav>
          <ConsultButton location="chem-header" label="Book free consultation" className="btn btn-primary btn-sm lp-top-cta" icon={false} />
        </div>
      </header>

      <main>
        {/* 1. Hero */}
        <section className="lp-hero" ref={heroRef}>
          <div className="wrap lp-hero-inner">
            <div className="lp-hero-copy">
              <p className="lp-kicker"><FlaskConical size={16} aria-hidden="true" /> {chem.title} · {site.period}</p>
              <h1>Helping A-Level Chemistry Students Reach A/A* Potential</h1>
              <p className="lp-lede">
                Specialist A-Level Chemistry teaching for <strong>AQA</strong> and <strong>OCR A</strong> students. Build subject
                understanding, strengthen exam technique and develop confidence.
              </p>
              <div className="lp-cta">
                <ConsultButton location="chem-hero" className="btn btn-accent btn-lg" />
                <a className="btn btn-ghost-light btn-lg" href="#programme">See how it works</a>
              </div>
              <p className="lp-cta-note">Free · With Sundeep, founder of Accelerate Learning · No obligation</p>
              <ul className="lp-chips" aria-label="Programme at a glance">
                <li><GraduationCap size={16} aria-hidden="true" /> AQA &amp; OCR A</li>
                <li><Clock size={16} aria-hidden="true" /> Weekly 60-minute live lessons</li>
                <li><Users size={16} aria-hidden="true" /> Max 8 per group</li>
                <li><CalendarDays size={16} aria-hidden="true" /> January–June 2027</li>
              </ul>
            </div>
            <figure className="lp-hero-photo">
              <picture>
                {f.teachingPhotoWebp && <source srcSet={f.teachingPhotoWebp} type="image/webp" />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.teachingPhoto ?? ""} alt="Sundeep, founder of Accelerate Learning, presenting to a live audience" width={890} height={900} fetchPriority="high" />
              </picture>
              <figcaption>Sundeep, founder of Accelerate Learning</figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Challenges */}
        <section className="wrap pad">
          <p className="lp-eyebrow">The challenge</p>
          <h2 className="lp-h2">Knowing the content isn&apos;t the same as scoring the marks.</h2>
          <p className="section-lede">
            Many students understand their Chemistry notes but find it hard to apply that understanding to demanding examination
            questions. Here is how the programme tackles the most common challenges.
          </p>
          <div className="lp-challenges">
            {challenges.map(({ Icon, title, problem, help }) => (
              <article key={title} className="lp-challenge">
                <span className="lp-icon" aria-hidden="true"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p className="lp-problem">{problem}</p>
                <p className="lp-help"><CheckCircle2 size={18} aria-hidden="true" /><span>{help}</span></p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Exam boards */}
        <section className="lp-band">
          <div className="wrap pad">
            <p className="lp-eyebrow">Exam boards</p>
            <h2 className="lp-h2">Taught for AQA and OCR A</h2>
            <div className="lp-boards">
              {boards.map((b) => (
                <div key={b} className="lp-board">
                  <span className="lp-board-name">{b}</span>
                  <span>A-level Chemistry</span>
                </div>
              ))}
            </div>
            <p className="section-lede">
              The two specifications share a lot of chemistry, but they are organised and examined differently. We don&apos;t treat
              them as identical: students work to the content and question styles of their own board. We&apos;ll confirm how this
              works for your child at the consultation.
            </p>
          </div>
        </section>

        {/* 4–6. The programme */}
        <section className="wrap pad" id="programme">
          <p className="lp-eyebrow">The programme</p>
          <h2 className="lp-h2">Six months of structured Chemistry, January–June 2027</h2>
          <div className="lp-includes">
            {includes.map(({ Icon, title, text }) => (
              <div key={title} className="lp-include">
                <span className="lp-icon" aria-hidden="true"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <ol className="lp-months">
            {chem.pathway.map((m) => (
              <li key={m.month}>
                <span className="lp-month">{m.month}</span>
                <strong>{m.stage}</strong>
                <span>{m.focus}</span>
              </li>
            ))}
          </ol>
          <p className="small-print">The monthly outline is indicative. Pace and emphasis are adapted to each group.</p>
          <div className="lp-inline-cta">
            <p>Want to know if the programme suits your child?</p>
            <ConsultButton location="chem-programme" />
          </div>
        </section>

        {/* 7. Founder */}
        <section className="lp-founder" id="founder">
          <div className="wrap pad lp-founder-inner">
            {f.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.photo} alt={`${f.name}, ${f.role}`} className="lp-founder-photo" width={600} height={750} loading="lazy" />
            )}
            <div>
              <p className="lp-eyebrow lp-eyebrow-light">Meet the founder</p>
              <h2 className="lp-h2">Sundeep, Founder of Accelerate Learning</h2>
              <p>When you book a free consultation, you speak directly with Sundeep about your child&apos;s Chemistry.</p>
              <ul className="lp-creds">
                <li><CheckCircle2 size={20} aria-hidden="true" /> First-class Master&apos;s in Chemistry with Mathematics</li>
                <li><CheckCircle2 size={20} aria-hidden="true" /> Has taught over 300 students</li>
                <li><CheckCircle2 size={20} aria-hidden="true" /> AI specialist in education and developer of ChemMark AI</li>
                <li><CheckCircle2 size={20} aria-hidden="true" /> Founder of Accelerate Learning</li>
              </ul>
              <ConsultButton location="chem-founder" />
            </div>
          </div>
        </section>

        {/* 8. Testimonials and outcomes */}
        <section className="wrap pad" id="results">
          <p className="lp-eyebrow">Results and reviews</p>
          <h2 className="lp-h2">What students and parents say</h2>
          <Results items={resultsFor("alevel-chemistry")} heading="Recent results from our students" />
          <Reviews items={reviewsFor("alevel-chemistry")} heading="Chemistry reviews on Trustpilot" />
        </section>

        {/* 9. How it works */}
        <section className="lp-band">
          <div className="wrap pad lp-how">
            <div>
              <p className="lp-eyebrow">How it works</p>
              <h2 className="lp-h2">From first conversation to first lesson</h2>
              <ol className="lp-steps">
                {steps.map((s, i) => (
                  <li key={s.title}>
                    <span className="lp-step-num">{i + 1}</span>
                    <div><strong>{s.title}</strong><span>{s.text}</span></div>
                  </li>
                ))}
              </ol>
            </div>
            <aside className="lp-consult card">
              <h3><MessageCircle size={20} aria-hidden="true" /> In your free consultation</h3>
              <ul className="ticks">{consultCovers.map((c) => <li key={c}>{c}</li>)}</ul>
              <ConsultButton location="chem-how" className="btn btn-accent btn-lg btn-block" />
              <p className="small-print">
                Booking a consultation doesn&apos;t guarantee a place. Places are offered afterwards, based on suitability and group
                availability.
              </p>
            </aside>
          </div>
        </section>

        {/* 10. FAQ */}
        <section className="wrap pad lp-faq" id="faq">
          <p className="lp-eyebrow">FAQ</p>
          <h2 className="lp-h2">Questions parents ask</h2>
          <div className="lp-faq-list">
            {faqs.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}<ChevronDown size={20} aria-hidden="true" /></summary>
                <div className="lp-faq-a">{a}</div>
              </details>
            ))}
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="lp-final">
          <div className="wrap pad">
            <h2>Let&apos;s discuss how we can support your child&apos;s A-Level Chemistry journey.</h2>
            <ConsultButton location="chem-final" />
            <p className="lp-contact">
              Or contact us: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> ·{" "}
              <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a>
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.provider.logo} alt={site.provider.logoAlt} className="footer-logo" width={64} height={64} loading="lazy" />
          <div>
            <p>{chem.title} · {site.period}</p>
            <p>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> · <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a>
            </p>
            <p className="social">
              {site.social.map((sl) => (
                <a key={sl.label} href={sl.url} target="_blank" rel="noopener noreferrer">{sl.label}</a>
              ))}
            </p>
            <p><Link href="/">All programmes</Link> · <PrivacyLink /><CookieSettingsLink /></p>
          </div>
        </div>
      </footer>

      <div className={`lp-sticky ${showBar ? "is-on" : ""} ${hostBadge ? "host-badge" : ""}`} aria-hidden={!showBar}>
        <ConsultButton location="chem-sticky" className="btn btn-accent btn-lg btn-block" />
      </div>
    </div>
  );
}
