import { site } from "@/config/site";

/**
 * DRAFT privacy notice for the registration-of-interest form. It describes
 * what this site actually collects and does. Items in site.privacy that are
 * null are shown as marked placeholders. Accelerate Learning must review and
 * approve this text (ideally with professional advice) before launch.
 */
export default function PrivacyNotice() {
  const p = site.privacy;
  const ph = (v: string | null, label: string) => v ?? <span className="placeholder">[{label}]</span>;
  return (
    <article className="privacy">
      {p.isDraft && (
        <p className="notice notice-warn">
          Draft for review by Accelerate Learning before launch.
        </p>
      )}
      <h1>Privacy notice: registration of interest</h1>
      <p className="small-print">{site.programmeTitle} · {site.period} · Last updated {p.lastUpdated}</p>

      <h2>Who we are</h2>
      <p>
        Accelerate Learning ({ph(p.legalName, "legal entity name and address")}) is responsible for the information you give us
        on this site. Contact us at <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> or {site.contact.phone}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your name, email address, telephone number and preferred contact method.</li>
        <li>Your child&apos;s name, school year, current working grade, examination board and, if you choose to tell us, their school or college.</li>
        <li>The areas you would like your child to develop, anything else you choose to tell us about their goals or learning needs, and your preferred teaching days and times.</li>
        <li>Your consent choices and the date you gave them.</li>
      </ul>
      <p>Please only tell us about learning needs that are relevant to teaching your child. We do not take payment details at this stage.</p>

      <h2>Why we use it</h2>
      <ul>
        <li>To review your registration, contact you about the programme, arrange an initial assessment where appropriate and allocate a suitable group and timetable. We do this because you have asked us to, as a step before any enrolment.</li>
        <li>To send you updates about future Accelerate Learning programmes, only if you tick the optional box. You can withdraw this consent at any time by emailing us or using the unsubscribe link in any update.</li>
      </ul>

      <h2>Who can see it</h2>
      <p>
        Only Accelerate Learning staff who manage registrations. We use trusted service providers to run the site: website hosting
        and form handling (Netlify, {ph(p.dataLocation, "data storage region")}). If you book a consultation, Calendly handles that
        booking under its own privacy policy. We do not sell your information.
      </p>

      <h2>Cookies and measurement</h2>
      <p>
        With your permission only, we use Google Analytics and the Meta Pixel to understand how visitors use the site and how well
        our adverts work, for example whether someone booked a consultation after visiting. We don&apos;t send your name, email or
        child&apos;s details to them. If you don&apos;t accept, these tools are not loaded. The Calendly booking pop-up is provided by
        Calendly to let you book a consultation.
      </p>

      <h2>How long we keep it</h2>
      <p>{ph(p.retention, "retention period, e.g. how long registrations that do not proceed are kept")}</p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete the information we hold, object to or restrict how we use it, and withdraw consent
        to updates at any time. Email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>. If you are unhappy with
        how we handle your information, you can complain to the Information Commissioner&apos;s Office at ico.org.uk.
      </p>
    </article>
  );
}
