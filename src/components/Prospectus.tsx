"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  LineChart,
  Mail,
  MessageCircle,
  PenLine,
  Phone,
  Route,
  School,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { getProgramme, pathwayDisclaimer, priceText, programmes, stages, type Programme, type Stage } from "@/config/programmes";
import { site } from "@/config/site";
import { generalReviews, reviewsFor } from "@/config/reviews";
import Link from "next/link";
import RegisterFlow from "./RegisterFlow";
import ConsultButton from "./ConsultButton";
import CookieSettingsLink from "./CookieSettingsLink";
import BookCallButton from "./BookCallButton";
import Partnership from "./Partnership";
import Reviews from "./Reviews";
import Results from "./Results";
import { results, resultsFor } from "@/config/results";
import PrivacyLink from "./PrivacyLink";

const steps = ["Welcome", "Level", "Programme", "Overview", "Pathway", "Teaching", "Pricing"] as const;

type Props = { storage: "supabase" | "file" | "netlify" | "preview" | null };

export default function Prospectus({ storage }: Props) {
  const [screen, setScreen] = useState(0);
  const [reached, setReached] = useState(0);
  const [stage, setStage] = useState<Stage | null>(null);
  const [programmeId, setProgrammeId] = useState<Programme["id"] | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const topRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  const programme = programmeId ? programmes.find((p) => p.id === programmeId)! : null;
  // A-level Chemistry leads with the free consultation (Sundeep's brief, 22 Dec 2026).
  const consultFirst = programme?.id === "alevel-chemistry";
  const stageProgrammes = programmes.filter((p) => p.stage === stage);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    topRef.current?.focus({ preventScroll: true });
  }, [screen]);

  const goTo = (n: number) => {
    setScreen(n);
    setReached((r) => Math.max(r, n));
  };

  const chooseStage = (s: Stage) => {
    setStage(s);
    const list = programmes.filter((p) => p.stage === s);
    if (programmeId && !list.some((p) => p.id === programmeId)) {
      setProgrammeId(null);
      setReached(2);
    }
    goTo(2);
  };

  const chooseProgramme = (id: Programme["id"]) => {
    setProgrammeId(id);
    goTo(3);
  };

  const canNext = screen === 0 || (screen === 1 && !!stage) || (screen === 2 && !!programme);
  const nextLabel = ["Explore the Programmes", "See programmes", "View overview", "See the six-month pathway", "How teaching works", "Pricing and next steps"][screen];
  const accentStyle = programme ? ({ "--accent": programme.accent, "--accent-ink": programme.accentInk } as React.CSSProperties) : undefined;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="topbar-logo" onClick={() => goTo(0)} aria-label="Back to start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.provider.logo} alt={site.provider.logoAlt} />
          </button>
          <nav className="steps" aria-label="Progress">
            <ol>
              {steps.map((label, i) => {
                const enabled = i <= reached && (i < 2 || (i === 2 && !!stage) || !!programme);
                return (
                  <li key={label}>
                    <button
                      className={`step ${i === screen ? "is-active" : ""} ${i < screen ? "is-done" : ""}`}
                      aria-current={i === screen ? "step" : undefined}
                      disabled={!enabled}
                      onClick={() => goTo(i)}
                    >
                      <span className="step-num">{i + 1}</span>
                      <span className="step-label">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          {programme && consultFirst && (
            <ConsultButton location="wizard-topbar" label="Book free consultation" className="btn btn-accent btn-sm topbar-cta" icon={false} />
          )}
          {programme && !consultFirst && (
            <button className="btn btn-accent btn-sm topbar-cta" onClick={() => setRegisterOpen(true)}>
              Register Your Interest
            </button>
          )}
        </div>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${((screen + 1) / steps.length) * 100}%` }} />
        </div>
      </header>

      {storage === "preview" && (
        <div className="demo-banner" role="note">
          Preview: you can try the whole journey, including the registration form, but nothing you enter is saved or sent.
        </div>
      )}
      {storage === "file" && (
        <div className="demo-banner" role="note">
          Demonstration mode: registrations are saved to a local file on this computer only. Connect Supabase before launch.
        </div>
      )}

      <main className={`screen screen-${screen}`} ref={topRef} tabIndex={-1} style={accentStyle}>
        {screen === 0 && <Welcome onStart={() => goTo(1)} />}

        {screen === 1 && (
          <section className="wrap pad">
            <Heading step={2} title="Which stage is your child at?" lede="Choose a level to see the programmes available." />
            <div className="stage-grid">
              {stages.map((s) => {
                const count = programmes.filter((p) => p.stage === s.id).length;
                return (
                  <button key={s.id} className={`stage-card ${stage === s.id ? "is-selected" : ""}`} onClick={() => chooseStage(s.id)}>
                    <span className="stage-icon" aria-hidden="true">{s.id === "GCSE" ? <School /> : <GraduationCap />}</span>
                    <span className="stage-title">{s.title}</span>
                    <span className="stage-years">{s.years}</span>
                    <span className="stage-blurb">{s.blurb}</span>
                    <span className="stage-count">
                      {count} programme{count === 1 ? "" : "s"} <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {screen === 2 && stage && (
          <section className="wrap pad">
            <Heading step={3} title={`${stage} programmes`} lede="Select a programme to see what your child will learn, how it is taught and how to register." />
            <div className={`cards cards-${stageProgrammes.length}`}>
              {stageProgrammes.map((p) => (
                <article key={p.id} className="card prog-card" style={{ "--accent": p.accent, "--accent-ink": p.accentInk } as React.CSSProperties}>
                  <div className="prog-band">
                    <span className="prog-glyph" aria-hidden="true">{glyphs[p.id]}</span>
                    <h2>
                      <span className="prog-subject">{p.subject}</span>
                      <span className="prog-level">{p.level}</span>
                    </h2>
                  </div>
                  <p>{p.summary}</p>
                  <p className="prog-outcome"><span>Aim</span>{p.outcome}</p>
                  <Facts p={p} />
                  <PlacesBar p={p} />
                  <button className="btn btn-primary btn-block" onClick={() => chooseProgramme(p.id)}>
                    Explore Programme <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
            <button className="linkish back-link" onClick={() => goTo(1)}>
              <ArrowLeft size={16} aria-hidden="true" /> Choose a different level
            </button>
          </section>
        )}

        {screen === 3 && programme && (
          <section className="wrap pad">
            <p className="kicker">Step 4 of {steps.length}</p>
            <div className="overview-head">
              <span className="prog-glyph prog-glyph-lg" aria-hidden="true">{glyphs[programme.id]}</span>
              <div>
                <p className="kicker kicker-accent">{programme.subject}</p>
                <h1 className="h-page">{programme.title}</h1>
              </div>
            </div>
            <div className="overview-grid">
              <div className="ov-intro">
                {programme.positioning.map((t) => <p key={t} className="lede-sm">{t}</p>)}
                <p className="prog-outcome"><span>Aim</span>{programme.outcome}</p>
              </div>
              <div className="ov-areas">
                <h2 className="h-sm">Indicative subject areas</h2>
                <ul className="chips">{programme.subjectAreas.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
              <aside className="register-panel">
                <PriceLine p={programme} />
                <Facts p={programme} />
                <PlacesBar p={programme} />
                {consultFirst ? (
                  <>
                    <ConsultButton location="wizard-overview" className="btn btn-accent btn-block btn-lg" />
                    <Link className="btn btn-outline btn-block btn-lg" href="/a-level-chemistry">Read the full Chemistry page</Link>
                    <p className="small-print">
                      A free conversation with Sundeep about your child&apos;s Chemistry, exam board, timetable and fees. Booking doesn&apos;t
                      guarantee a place. Prefer a form?{" "}
                      <button className="linkish" onClick={() => setRegisterOpen(true)}>Register your interest</button>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="choice-label">Two ways to take the next step:</p>
                    <button className="btn btn-accent btn-block btn-lg" onClick={() => setRegisterOpen(true)}>
                      Register Your Interest
                    </button>
                    <BookCallButton className="btn btn-primary btn-block btn-lg" location="wizard-overview" />
                    <p className="small-print">Registering takes about three minutes and needs no payment. A call is a short chat with Sundeep. Places are confirmed after an initial conversation and assessment.</p>
                  </>
                )}
              </aside>
            </div>
            {programme.id === "alevel-chemistry" && <TeachingPhoto />}
            <Results items={resultsFor(programme.id)} heading="Recent results from our students" />
            {reviewsFor(programme.id).length > 0 && (
              <Reviews items={reviewsFor(programme.id)} heading={`What students and parents say about our ${programme.shortTitle.replace(/^A-level |^GCSE /, "")} teaching`} />
            )}
          </section>
        )}

        {screen === 4 && programme && (
          <section className="wrap pad">
            <Heading step={5} title="Your child's six-month learning pathway" lede={programme.pathwayNote} />
            <Pathway programme={programme} />
            <p className="small-print">{pathwayDisclaimer}</p>
          </section>
        )}

        {screen === 5 && (
          <section className="wrap pad">
            <Heading step={6} title="More than just another weekly lesson." lede="Each programme is a structured six-month course, designed to include the following for every student." />
            <ol className="model">
              {teachingModel.map(({ title, text, Icon }, i) => (
                <li key={title} style={{ "--tone": tones[i % tones.length] } as React.CSSProperties}>
                  <span className="model-icon" aria-hidden="true"><Icon size={22} /></span>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {screen === 6 && programme && (
          <>
            <section className="wrap pad">
              <Heading
                step={7}
                title={programme.pricePerWeek == null ? "Fees and next steps" : "Pricing and next steps"}
                lede={programme.pricePerWeek == null
                  ? "Fees for this programme are discussed during your free consultation with Sundeep."
                  : "One weekly price covers the full programme experience, from the baseline assessment to the final review."}
              />
              <div className="price-layout">
                <div className="card price-card">
                  <p className="price-name">{programme.subject}<span>{programme.level}</span></p>
                  {programme.pricePerWeek == null ? (
                    <p className="price-amount price-amount-tbc"><strong>{priceText(programme)}</strong></p>
                  ) : (
                    <p className="price-amount"><strong>£{programme.pricePerWeek}</strong><span>per week</span></p>
                  )}
                  <ul className="ticks">
                    <li>{site.period}</li>
                    <li>{programme.frequency}, live online</li>
                    <li>Maximum {programme.maxGroupSize} students per group</li>
                    <li>Baseline assessment, progress updates and final review</li>
                  </ul>
                  {consultFirst ? (
                    <ConsultButton location="wizard-pricing" className="btn btn-accent btn-block btn-lg" />
                  ) : (
                    <button className="btn btn-accent btn-block btn-lg" onClick={() => setRegisterOpen(true)}>Register Your Interest</button>
                  )}
                </div>
                <div>
                  {programme.pricePerWeek == null ? (
                    <>
                      <h2 className="h-sm">Fees</h2>
                      <ul className="ticks">
                        <li>The programme runs from January to June 2027.</li>
                        <li>Fees for this programme haven&apos;t been published yet.</li>
                        <li>Sundeep explains fees, timetable and group availability at your free consultation.</li>
                        <li>No payment is needed to book a consultation.</li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <h2 className="h-sm">How payment works</h2>
                      <ul className="ticks">
                        <li>The programme runs from January to June 2027.</li>
                        <li>Payment is through a weekly rolling subscription.</li>
                        <li>The weekly amount is how you pay for the structured six-month programme, not a one-off lesson.</li>
                        <li>No payment is taken when you register your interest. Payment only begins once a place is confirmed.</li>
                      </ul>
                    </>
                  )}
                  <h2 className="h-sm">Programme terms</h2>
                  <ul className="policy-list">
                    {site.policies.map((pol) => (
                      <li key={pol.key}>
                        <span>{pol.label}</span>
                        {pol.text ? <span>{pol.text}</span> : <span className="tbc">To be confirmed before enrolment</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
            <section className="band-dark">
              <div className="wrap pad">
                {consultFirst ? (
                  <>
                    <h2>What happens next</h2>
                    <ol className="journey">
                      <li><strong>Book a free consultation</strong><span>with Sundeep, at a time that suits you.</span></li>
                      <li><strong>Talk through your child&apos;s Chemistry</strong><span>their current position, exam board (AQA or OCR A) and goals.</span></li>
                      <li><strong>Timetable, group availability and fees</strong><span>explained, and whether the programme is suitable.</span></li>
                      <li><strong>Enrol if we both agree</strong><span>Booking a consultation doesn&apos;t guarantee a place.</span></li>
                    </ol>
                  </>
                ) : (
                  <>
                  <h2>What happens after you register</h2>
                  <ol className="journey">
                    <li><strong>We review your registration</strong><span>and contact you to talk about your child&apos;s starting point and goals.</span></li>
                    <li><strong>Baseline assessment</strong><span>where appropriate, to understand where your child is now.</span></li>
                    <li><strong>Group and timetable confirmed</strong><span>based on suitability and the teaching groups available.</span></li>
                    <li><strong>Enrolment confirmed</strong><span>and you set up the weekly subscription. Your child then begins the programme.</span></li>
                  </ol>
                  </>
                )}
                <div className="choice-grid">
                  <div className="choice-card">
                    <span className="choice-icon" aria-hidden="true"><ClipboardCheck /></span>
                    <h3>Register your interest</h3>
                    <p>A short form, about three minutes. We save your details securely and contact you about next steps.</p>
                    <button className="btn btn-accent btn-block btn-lg" onClick={() => setRegisterOpen(true)}>Register Your Interest</button>
                  </div>
                  <div className="choice-card">
                    <span className="choice-icon choice-icon-alt" aria-hidden="true"><Phone /></span>
                    <h3>Book a call</h3>
                    <p>Prefer to talk first? Choose a time that suits you for a short call with Sundeep.</p>
                    <BookCallButton className="btn btn-light btn-block btn-lg" />
                  </div>
                </div>
                <FounderNote light />
                <ContactLine />
                <p className="small-print">
                  Registering your interest does not guarantee a place and is not confirmed enrolment. Places are confirmed after assessment and group allocation.
                </p>
              </div>
            </section>
          </>
        )}
      </main>

      {screen > 0 && (
        <div className={`actionbar ${storage === "netlify" ? "host-badge" : ""}`}>
          <div className="actionbar-inner">
            <button className="btn btn-outline btn-icon" onClick={() => goTo(screen - 1)} aria-label="Back">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            {programme && screen >= 3 && consultFirst && (
              <ConsultButton location="wizard-actionbar" label="Book free consultation" className="btn btn-accent actionbar-register" icon={false} />
            )}
            {programme && screen >= 3 && !consultFirst && (
              <button className="btn btn-accent actionbar-register" onClick={() => setRegisterOpen(true)}>
                Register Your Interest
              </button>
            )}
            {screen < 6 && (screen >= 3 || canNext) && (
              <button className={`btn btn-primary ${screen >= 3 ? "actionbar-next" : ""}`} onClick={() => goTo(screen + 1)}>
                <span className="next-label">{nextLabel}</span> <ArrowRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="wrap footer-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.provider.logo} alt={site.provider.logoAlt} className="footer-logo" />
          <div>
            <p>{site.programmeTitle} · {site.period}</p>
            <p>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> · <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a>
            </p>
            <p className="social">
              {site.social.map((sl) => (
                <a key={sl.label} href={sl.url} target="_blank" rel="noopener noreferrer">
                  {sl.label} <span>{sl.handle}</span>
                </a>
              ))}
            </p>
            <p>
              <Link href="/a-level-chemistry">A-level Chemistry</Link> · <PrivacyLink />
              <CookieSettingsLink />
            </p>
          </div>
        </div>
      </footer>

      {registerOpen && (
        <RegisterFlow
          initialProgrammeId={programmeId}
          available={storage !== null}
          preview={storage === "preview"}
          netlify={storage === "netlify"}
          onProgrammeChange={(id) => {
            setProgrammeId(id);
            setStage(programmes.find((p) => p.id === id)!.stage);
            setReached((r) => Math.max(r, 3));
          }}
          onClose={() => setRegisterOpen(false)}
        />
      )}
    </>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <Partnership />
            <p className="kicker kicker-light">Featured: A-Level Chemistry A/A* Programme · {site.period}</p>
            <h1>{site.hero.headline}</h1>
            <p className="lede">{site.hero.supporting}</p>
            <div className="cta-row">
              <ConsultButton location="home-hero" className="btn btn-accent btn-lg" />
              <Link className="btn btn-ghost-light btn-lg" href="/a-level-chemistry">
                Explore A-level Chemistry <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <p className="hero-more">
              Also offering GCSE Mathematics and A-level Mathematics.{" "}
              <button className="linkish linkish-light" onClick={onStart}>See all programmes</button>
            </p>
          </div>
          <ul className="hero-facts" aria-label="A-Level Chemistry at a glance">
            <li><CalendarDays aria-hidden="true" /><strong>January–June 2027</strong><span>Six-month programme</span></li>
            <li><Video aria-hidden="true" /><strong>Weekly live online</strong><span>60-minute Chemistry lessons</span></li>
            <li><Users aria-hidden="true" /><strong>Up to 8</strong><span>students per group</span></li>
            <li><FlaskConical aria-hidden="true" /><strong>Specialist Chemistry</strong><span>AQA and OCR A</span></li>
            <li><GraduationCap aria-hidden="true" /><strong>Founder-led</strong><span>Academic support from Sundeep</span></li>
          </ul>
        </div>
      </section>
      <section className="wrap pad about">
        <FeaturedChemistry />
        <div className="about-grid">
          <div className="about-card">
            <span className="about-icon" aria-hidden="true"><GraduationCap /></span>
            <h2 className="h-sm">Who runs the programmes</h2>
            <p>
              <strong>Accelerate Learning</strong> is the academic programme provider. We design and deliver the programmes, and manage
              teaching, assessment, student progress and enrolment. <strong>Open to all students.</strong>
            </p>
          </div>
        </div>
        <TeachingPhoto />
        <div className="welcome-programmes">
          <h2 className="h-sm">Three specialist programmes</h2>
          <ul>
            {programmes.map((p) => (
              <li key={p.id} style={{ "--accent": p.accent, "--accent-ink": p.accentInk } as React.CSSProperties}>
                <span className="prog-glyph" aria-hidden="true">{glyphs[p.id]}</span>
                <span className="wp-name"><strong>{p.subject}</strong><span>{p.level}</span></span>
              </li>
            ))}
          </ul>
          <button className="btn btn-primary btn-lg" onClick={onStart}>
            Find the right programme <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        <Results items={results} heading="Results day 2026: real results from our students" />
        <Reviews items={generalReviews} heading="What students and parents say" />
        <div id="speak" className="speak card">
          <span className="about-icon" aria-hidden="true"><MessageCircle /></span>
          <div>
            <h2 className="h-sm">Prefer to speak to someone first?</h2>
            <p>Book a short call, or contact us directly. You can also register your interest without a call.</p>
            <FounderNote />
            <div className="cta-row">
              <BookCallButton className="btn btn-primary" />
            </div>
            <ContactLine dark />
            <p className="social social-inline">
              Follow us:{" "}
              {site.social.map((sl) => (
                <a key={sl.label} href={sl.url} target="_blank" rel="noopener noreferrer">{sl.label}</a>
              ))}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function FeaturedChemistry() {
  const chem = getProgramme("alevel-chemistry")!;
  return (
    <div className="featured" style={{ "--accent": chem.accent, "--accent-ink": chem.accentInk } as React.CSSProperties}>
      <div className="featured-copy">
        <p className="featured-kicker"><FlaskConical size={16} aria-hidden="true" /> Featured programme</p>
        <h2>{chem.title}</h2>
        <p>{chem.summary} For students studying <strong>AQA</strong> or <strong>OCR A</strong>.</p>
        <ul className="ticks">
          <li>{chem.frequency}</li>
          <li>Maximum {chem.maxGroupSize} students per group</li>
          <li>{site.period}</li>
          <li>{priceText(chem)}</li>
        </ul>
      </div>
      <div className="featured-actions">
        <PlacesBar p={chem} />
        <ConsultButton location="home-featured" className="btn btn-accent btn-lg btn-block" />
        <Link className="btn btn-outline btn-lg btn-block" href="/a-level-chemistry">
          Explore A-level Chemistry <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <p className="small-print">Free, with Sundeep. Booking a consultation doesn&apos;t guarantee a place.</p>
      </div>
    </div>
  );
}

function TeachingPhoto() {
  const f = site.founder;
  if (!f.teachingPhoto) return null;
  return (
    <figure className="teaching-photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.teachingPhoto} alt={f.teachingCaption} width={864} height={700} loading="lazy" />
      <figcaption>
        <span className="tp-kicker">Meet the founder</span>
        <strong className="tp-name">{f.name}</strong>
        <span className="tp-role">{f.role} · {f.teachingCaption.replace(/^Sundeep /, "Pictured ")}</span>
        <ul className="tp-creds">{f.credentials.map((c) => <li key={c}>{c}</li>)}</ul>
      </figcaption>
    </figure>
  );
}

function FounderNote({ light = false }: { light?: boolean }) {
  const f = site.founder;
  return (
    <div className={`founder ${light ? "founder-light" : ""}`}>
      {f.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={f.photo} alt={`${f.name}, ${f.role}`} className="founder-photo" />
      ) : (
        <span className="founder-avatar" aria-hidden="true">{f.name.charAt(0)}</span>
      )}
      <div>
        <p>{f.callLine}</p>
        <p className="founder-meta"><strong>{f.name}</strong> · {f.role}</p>
        <ul className="founder-creds">{f.credentials.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
    </div>
  );
}

function ContactLine({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`contact-line ${dark ? "contact-line-dark" : ""}`}>
      <span><Mail size={16} aria-hidden="true" /> <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></span>
      <span><Phone size={16} aria-hidden="true" /> <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phone}</a></span>
    </p>
  );
}

function Heading({ step, title, lede }: { step: number; title: string; lede?: string }) {
  return (
    <div className="heading">
      <p className="kicker">Step {step} of {steps.length}</p>
      <h1 className="h-page">{title}</h1>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  );
}

function PlacesBar({ p }: { p: Programme }) {
  const pct = p.placesFilledPercent;
  if (pct == null) return null;
  return (
    <div className="places">
      <p className="places-label"><strong>{pct}% of places filled</strong></p>
      <div className="places-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct}% of places filled`}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function PriceLine({ p }: { p: Programme }) {
  if (p.pricePerWeek == null) return <p className="register-price register-price-tbc"><strong>{priceText(p)}</strong></p>;
  return <p className="register-price"><strong>£{p.pricePerWeek}</strong> per week</p>;
}

function Facts({ p }: { p: Programme }) {
  return (
    <dl className="facts">
      <div><dt><CalendarDays size={16} aria-hidden="true" /> Duration</dt><dd>{p.duration}</dd></div>
      <div><dt><Video size={16} aria-hidden="true" /> Teaching</dt><dd>Live online, weekly</dd></div>
      <div><dt><Users size={16} aria-hidden="true" /> Group size</dt><dd>Maximum {p.maxGroupSize}</dd></div>
    </dl>
  );
}

function Pathway({ programme: p }: { programme: Programme }) {
  const [open, setOpen] = useState(0);
  return (
    <ol className="timeline">
      {p.pathway.map((m, i) => {
        const isOpen = open === i;
        const panelId = `${p.id}-m${i}`;
        return (
          <li key={m.month} className={`tl-item ${isOpen ? "is-open" : ""}`}>
            <button className="tl-head" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span className="tl-dot" aria-hidden="true">{m.month.slice(0, 3)}</span>
              <span className="tl-text">
                <span className="tl-month">{m.month}</span>
                <span className="tl-stage">{m.stage}</span>
              </span>
              <span className="tl-chev" aria-hidden="true" />
            </button>
            <div id={panelId} className="tl-body" hidden={!isOpen}>
              <p className="tl-focus">{m.focus}</p>
              <div className="tl-grid">
                <div><h4><Route size={15} aria-hidden="true" /> Indicative content</h4><ul>{m.content.map((c) => <li key={c}>{c}</li>)}</ul></div>
                <div><h4><PenLine size={15} aria-hidden="true" /> Skills developed</h4><ul>{m.skills.map((c) => <li key={c}>{c}</li>)}</ul></div>
                <div><h4><FileText size={15} aria-hidden="true" /> Questions practised</h4><ul>{m.questions.map((c) => <li key={c}>{c}</li>)}</ul></div>
                <div><h4><LineChart size={15} aria-hidden="true" /> How progress is assessed</h4><p>{m.assessment}</p></div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const glyphs: Record<Programme["id"], React.ReactNode> = {
  "gcse-maths": <>x²</>,
  "alevel-maths": <>∫</>,
  "alevel-chemistry": <>⇌</>,
};

const tones = ["#3FAE9F", "#2F6A9C", "#C46A1E", "#1F7A6F"];

const teachingModel: { title: string; text: string; Icon: LucideIcon }[] = [
  { title: "Structured learning", text: "Students follow a six-month academic programme with a clear learning progression.", Icon: Route },
  { title: "Specialist live teaching", text: "Scheduled live online sessions focused on developing subject understanding and applying knowledge.", Icon: Video },
  { title: "Small-group learning", text: "Each group is limited to a maximum of eight students, so students can ask questions, engage with the teacher and receive guidance.", Icon: Users },
  { title: "Baseline assessment", text: "An initial assessment establishes each student's starting point and identifies the areas to develop.", Icon: ClipboardCheck },
  { title: "Guided practice", text: "Students work through carefully selected questions and examination-style problems.", Icon: PenLine },
  { title: "Progress monitoring", text: "Development is monitored through regular assessments and review of students' work.", Icon: LineChart },
  { title: "Parent communication", text: "Parents receive updates on their child's progress and areas for further development.", Icon: MessageCircle },
  { title: "Final review", text: "At the end of the programme, parents receive a summary of progress and recommended next steps.", Icon: FileText },
];
