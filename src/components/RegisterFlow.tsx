"use client";

import { cloneElement, useEffect, useMemo, useRef, useState } from "react";
import { getProgramme, priceText, programmes, type Programme } from "@/config/programmes";
import { interestLevels, site, teachingDays, teachingTimes } from "@/config/site";
import PrivacyLink from "./PrivacyLink";
import { getUtms } from "@/lib/tracking";
import { registrationSchema, stepFields, type RegistrationInput } from "@/lib/registration-schema";

type Props = {
  initialProgrammeId: Programme["id"] | null;
  available: boolean;
  /** Demo mode: completes the journey without sending anything to the server. */
  preview?: boolean;
  /** Save to Netlify Forms instead of the /api/register endpoint. */
  netlify?: boolean;
  onProgrammeChange: (id: Programme["id"]) => void;
  onClose: () => void;
};

type Form = Omit<RegistrationInput, "programmeId" | "submissionKey" | "consentOnBehalf" | "consentPrivacy"> & {
  consentOnBehalf: boolean;
  consentPrivacy: boolean;
};

const emptyForm: Form = {
  parentName: "",
  parentEmail: "",
  parentPhone: "",
  contactMethod: "" as Form["contactMethod"],
  studentName: "",
  yearGroup: "",
  workingGrade: "",
  examBoard: "",
  school: "",
  supportAreas: [],
  comments: "",
  preferredDays: [],
  preferredTimes: [],
  interestLevel: "" as Form["interestLevel"],
  consentOnBehalf: false,
  consentPrivacy: false,
  consentMarketing: false,
  website: "",
};

const stepTitles = ["Parent or guardian", "Your child", "Academic support", "Preferences", "Privacy and consent"];

type Errors = Record<string, string>;

function newKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16),
  );
}

/** Must match the form name in public/__forms.html. */
const NETLIFY_FORM_NAME = "register-interest";

export default function RegisterFlow({ initialProgrammeId, available, preview = false, netlify = false, onProgrammeChange, onClose }: Props) {
  const [programmeId, setProgrammeId] = useState<Programme["id"] | null>(initialProgrammeId);
  const [step, setStep] = useState(initialProgrammeId ? 0 : -1); // -1 = choose programme
  const [form, setForm] = useState<Form>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [reference, setReference] = useState("");
  const submissionKey = useRef(newKey());
  const headingRef = useRef<HTMLHeadingElement>(null);

  const programme = programmeId ? getProgramme(programmeId)! : null;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && status !== "submitting" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, status]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step, status]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  };

  const toggle = (key: "supportAreas" | "preferredDays" | "preferredTimes", value: string) => {
    const list = (form[key] as string[]) || [];
    set(key, (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]) as never);
  };

  const pickProgramme = (id: Programme["id"]) => {
    const p = getProgramme(id)!;
    setProgrammeId(id);
    onProgrammeChange(id);
    // Clear answers that don't apply to the newly chosen programme.
    setForm((f) => ({
      ...f,
      yearGroup: p.registration.yearGroups.includes(f.yearGroup) ? f.yearGroup : "",
      workingGrade: p.registration.workingGrades.includes(f.workingGrade) ? f.workingGrade : "",
      examBoard: p.registration.examBoards.includes(f.examBoard) ? f.examBoard : "",
      supportAreas: (f.supportAreas || []).filter((a) => p.registration.supportAreas.includes(a)),
    }));
    setStep(0);
  };

  const payload = useMemo(
    () => ({ ...form, programmeId: programmeId ?? undefined, submissionKey: submissionKey.current }),
    [form, programmeId],
  );

  function validate(stepsToCheck: number[]): Errors {
    const result = registrationSchema.safeParse(payload);
    if (result.success) return {};
    const fields = new Set(stepsToCheck.flatMap((s) => stepFields[s] as string[]));
    const errs: Errors = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0]);
      if (fields.has(key) && !errs[key]) errs[key] = issue.message;
    }
    return errs;
  }

  const next = () => {
    const errs = validate([step]);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep((s) => s + 1);
    else focusFirstError(errs);
  };

  const back = () => {
    setErrors({});
    setStep((s) => s - 1);
  };

  function focusFirstError(errs: Errors) {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
  }

  async function submit() {
    if (status === "submitting") return;
    const errs = validate([0, 1, 2, 3, 4]);
    if (Object.keys(errs).length) {
      setErrors(errs);
      const firstStep = stepFields.findIndex((fs) => fs.some((f) => errs[f as string]));
      setStep(firstStep);
      focusFirstError(errs);
      return;
    }
    setStatus("submitting");
    setServerMessage("");
    if (preview) {
      await new Promise((r) => setTimeout(r, 900));
      setReference("PREVIEW");
      setStatus("done");
      return;
    }
    if (netlify && programme) {
      const ref = submissionKey.current.slice(0, 8).toUpperCase();
      const list = (v: unknown) => (Array.isArray(v) ? v.join(", ") : String(v ?? ""));
      const fields: Record<string, string> = {
        "form-name": NETLIFY_FORM_NAME,
        reference: ref,
        programme: programme.pricePerWeek == null ? programme.title : `${programme.title} (£${programme.pricePerWeek}/week)`,
        parentName: form.parentName,
        parentEmail: form.parentEmail,
        parentPhone: form.parentPhone,
        contactMethod: form.contactMethod,
        studentName: form.studentName,
        yearGroup: form.yearGroup,
        workingGrade: form.workingGrade,
        examBoard: form.examBoard,
        school: form.school ?? "",
        supportAreas: list(form.supportAreas),
        comments: form.comments ?? "",
        preferredDays: list(form.preferredDays),
        preferredTimes: list(form.preferredTimes),
        interestLevel: form.interestLevel,
        consentOnBehalf: "Yes",
        consentPrivacy: "Yes",
        consentMarketing: form.consentMarketing ? "Yes" : "No",
        website: form.website ?? "",
        source: Object.entries(getUtms()).map(([k, v]) => `${k}=${v}`).join("&"),
      };
      try {
        const res = await fetch("/__forms.html", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(fields).toString(),
        });
        if (res.ok) {
          setReference(ref);
          setStatus("done");
          return;
        }
        setStatus("error");
        setServerMessage("Something went wrong and your details have not been saved. Please try again in a moment, or book a call with us.");
      } catch {
        setStatus("error");
        setServerMessage("We couldn't reach our server, so your details have not been saved. Please check your connection and try again.");
      }
      return;
    }
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setReference(data.reference);
        setStatus("done");
        return;
      }
      if (res.status === 400 && data.fields) {
        const fieldErrs: Errors = {};
        for (const f of data.fields as { path: string; message: string }[]) {
          const k = f.path.split(".")[0];
          if (!fieldErrs[k]) fieldErrs[k] = f.message;
        }
        setErrors(fieldErrs);
        const firstStep = stepFields.findIndex((fs) => fs.some((f) => fieldErrs[f as string]));
        if (firstStep >= 0) setStep(firstStep);
        setStatus("idle");
        return;
      }
      setStatus("error");
      setServerMessage(
        res.status === 503
          ? "Online registration is not open yet, so your details have not been saved. Please try again soon or book a call with us."
          : "Something went wrong and your details have not been saved. Please try again in a moment.",
      );
    } catch {
      setStatus("error");
      setServerMessage("We couldn't reach our server, so your details have not been saved. Please check your connection and try again.");
    }
  }

  const reg = programme?.registration;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="reg-heading">
      <div className="modal-backdrop" onClick={() => status !== "submitting" && onClose()} />
      <div className="modal-panel">
        <div className="modal-top">
          <span className="modal-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.provider.logo} alt="" />
            Register Your Interest
          </span>
          <button className="modal-close" onClick={onClose} disabled={status === "submitting"} aria-label="Close registration">
            ×
          </button>
        </div>

        {status === "done" && programme ? (
          <div className="modal-body confirm">
            <div className="confirm-mark" aria-hidden="true">✓</div>
            <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Thank you for registering your interest.</h2>
            <p>Thank you for your interest in Accelerate Learning&apos;s Specialist Academic Programmes.</p>
            <div className="summary">
              <p><strong>{programme.title}</strong></p>
              <p>{site.period} · {priceText(programme)}</p>
              {reference && <p className="ref">{preview ? "Preview only: nothing was saved or sent." : `Reference: ${reference}`}</p>}
            </div>
            <p>
              We will review your registration and contact you to discuss your child&apos;s academic starting point, programme
              suitability and available teaching groups.
            </p>
            <p>The next steps may include an initial baseline assessment and confirmation of the appropriate group and timetable.</p>
            <p className="small-print">
              Registering your interest does not guarantee a place and is not confirmed enrolment. No payment is required at this stage.
            </p>
            <button className="btn btn-primary" onClick={onClose}>Back to the programmes</button>
          </div>
        ) : (
          <>
            {step >= 0 && (
              <div className="reg-progress" aria-label={`Step ${step + 1} of 5: ${stepTitles[step]}`}>
                {stepTitles.map((t, i) => (
                  <span key={t} className={i < step ? "done" : i === step ? "current" : ""} />
                ))}
                <p>Step {step + 1} of 5 · {stepTitles[step]}</p>
              </div>
            )}

            <form
              className="modal-body"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (step < 4) next();
                else submit();
              }}
            >
              {/* honeypot */}
              <input
                type="text"
                name="website"
                className="hp"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => set("website", e.target.value)}
                aria-hidden="true"
              />

              {!available && (
                <p className="notice notice-warn">
                  Online registration is not open yet. You can look through the form, but submissions cannot be saved until it is connected.
                </p>
              )}

              {step === -1 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Which programme are you interested in?</h2>
                  <div className="choice-list">
                    {programmes.map((p) => (
                      <button type="button" key={p.id} className="choice" onClick={() => pickProgramme(p.id)}>
                        <span><strong>{p.subject}</strong> {p.level}</span>
                        <span>{priceText(p)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step >= 0 && programme && (
                <div className="selected-prog">
                  <span>{programme.title}</span>
                  <button type="button" className="linkish" onClick={() => setStep(-1)}>Change</button>
                </div>
              )}

              {step === 0 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Let&apos;s get started.</h2>
                  <p className="muted">
                    Tell us a little about yourself so we can contact you about the programme and discuss the next steps.
                  </p>
                  <p className="call-alt">
                    Prefer to talk first? <a href={site.links.bookingUrl ?? "#"} target="_blank" rel="noopener noreferrer">Book a call instead</a>
                  </p>
                  <p className="req-key"><span className="req">*</span> Required</p>
                  <Field id="parentName" label="Parent/guardian full name" required error={errors.parentName}>
                    <input id="f-parentName" autoComplete="name" value={form.parentName} onChange={(e) => set("parentName", e.target.value)} />
                  </Field>
                  <Field id="parentEmail" label="Email address" required error={errors.parentEmail}>
                    <input id="f-parentEmail" type="email" inputMode="email" autoComplete="email" value={form.parentEmail} onChange={(e) => set("parentEmail", e.target.value)} />
                  </Field>
                  <Field id="parentPhone" label="Contact telephone number" required error={errors.parentPhone}>
                    <input id="f-parentPhone" type="tel" inputMode="tel" autoComplete="tel" value={form.parentPhone} onChange={(e) => set("parentPhone", e.target.value)} />
                  </Field>
                  <Fieldset id="contactMethod" legend="Preferred contact method" required error={errors.contactMethod}>
                    <div className="pills" id="f-contactMethod" tabIndex={-1}>
                      {(["Email", "Telephone"] as const).map((m) => (
                        <Pill key={m} type="radio" name="contactMethod" checked={form.contactMethod === m} onChange={() => set("contactMethod", m)} label={m} />
                      ))}
                    </div>
                  </Fieldset>
                </>
              )}

              {step === 1 && reg && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Tell us about your child.</h2>
                  <p className="muted">Every student is welcome to register. Their current grade simply helps us understand their starting point.</p>
                  <Field id="studentName" label="Student full name" required error={errors.studentName}>
                    <input id="f-studentName" value={form.studentName} onChange={(e) => set("studentName", e.target.value)} />
                  </Field>
                  <Field id="yearGroup" label="Current school year" required error={errors.yearGroup}>
                    <Select id="f-yearGroup" value={form.yearGroup} options={reg.yearGroups} onChange={(v) => set("yearGroup", v)} />
                  </Field>
                  <Field id="workingGrade" label="Current working grade" required error={errors.workingGrade}>
                    <Select id="f-workingGrade" value={form.workingGrade} options={reg.workingGrades} onChange={(v) => set("workingGrade", v)} />
                  </Field>
                  <Field id="examBoard" label="Examination board" required error={errors.examBoard}>
                    <Select id="f-examBoard" value={form.examBoard} options={reg.examBoards} onChange={(v) => set("examBoard", v)} />
                  </Field>
                  <Field id="school" label="School or college (optional)" error={errors.school}>
                    <input id="f-school" value={form.school} onChange={(e) => set("school", e.target.value)} />
                  </Field>
                </>
              )}

              {step === 2 && reg && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">What would you like your child to develop?</h2>
                  <Fieldset id="supportAreas" legend="Choose all that apply" required error={errors.supportAreas}>
                    <div className="pills" id="f-supportAreas" tabIndex={-1}>
                      {reg.supportAreas.map((a) => (
                        <Pill key={a} type="checkbox" checked={form.supportAreas?.includes(a) ?? false} onChange={() => toggle("supportAreas", a)} label={a} />
                      ))}
                    </div>
                  </Fieldset>
                  <Field id="comments" label="Is there anything else you would like us to know about your child's academic goals or learning needs? (optional)" error={errors.comments}>
                    <textarea id="f-comments" rows={4} maxLength={2000} value={form.comments} onChange={(e) => set("comments", e.target.value)} />
                  </Field>
                </>
              )}

              {step === 3 && programme && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Programme preferences</h2>
                  <div className="summary">
                    <p><strong>{programme.title}</strong></p>
                    <ul>
                      <li>{site.period}</li>
                      <li>{priceText(programme)}</li>
                      <li>Live online teaching</li>
                      <li>Maximum {programme.maxGroupSize} students per group</li>
                    </ul>
                  </div>
                  <p className="muted">Timetables are not yet confirmed. Your preferences help us plan the teaching groups.</p>
                  <Fieldset id="preferredDays" legend="Preferred teaching days" required error={errors.preferredDays}>
                    <div className="pills" id="f-preferredDays" tabIndex={-1}>
                      {teachingDays.map((d) => (
                        <Pill key={d} type="checkbox" checked={form.preferredDays?.includes(d) ?? false} onChange={() => toggle("preferredDays", d)} label={d} />
                      ))}
                    </div>
                  </Fieldset>
                  <Fieldset id="preferredTimes" legend="Preferred teaching time" required error={errors.preferredTimes}>
                    <div className="pills" id="f-preferredTimes" tabIndex={-1}>
                      {teachingTimes.map((t) => (
                        <Pill key={t} type="checkbox" checked={form.preferredTimes?.includes(t) ?? false} onChange={() => toggle("preferredTimes", t)} label={t} />
                      ))}
                    </div>
                  </Fieldset>
                  <Fieldset id="interestLevel" legend="Would you like to proceed with registering your interest?" required error={errors.interestLevel}>
                    <div className="stack" id="f-interestLevel" tabIndex={-1}>
                      {interestLevels.map((l) => (
                        <Pill key={l} type="radio" name="interestLevel" checked={form.interestLevel === l} onChange={() => set("interestLevel", l)} label={l} />
                      ))}
                    </div>
                  </Fieldset>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} id="reg-heading">Privacy and consent</h2>
                  <p className="muted">
                    We only collect the information needed to process your registration and contact you about it.
                  </p>
                  <Check id="consentOnBehalf" checked={form.consentOnBehalf} onChange={(v) => set("consentOnBehalf", v)} error={errors.consentOnBehalf} required>
                    I am the parent or guardian of the student and I am submitting this information on their behalf.
                  </Check>
                  <Check id="consentPrivacy" checked={form.consentPrivacy} onChange={(v) => set("consentPrivacy", v)} error={errors.consentPrivacy} required>
                    I have read and understood the{" "}
<PrivacyLink>privacy notice</PrivacyLink>
                    .
                  </Check>
                  <Check id="consentMarketing" checked={form.consentMarketing ?? false} onChange={(v) => set("consentMarketing", v)}>
                    Optional: I would like to receive updates about future Accelerate Learning programmes. You can unsubscribe at any time.
                  </Check>
                  <p className="small-print">
                    This is a registration of interest. It does not guarantee a place, is not confirmed enrolment and no payment is taken.
                  </p>
                  {status === "error" && <p className="notice notice-error" role="alert">{serverMessage}</p>}
                </>
              )}

              {step >= 0 && (
                <div className="modal-actions">
                  {step > 0 ? (
                    <button type="button" className="btn btn-outline" onClick={back} disabled={status === "submitting"}>Back</button>
                  ) : <span />}
                  {step < 4 ? (
                    <button type="submit" className="btn btn-primary">Continue</button>
                  ) : (
                    <button type="submit" className="btn btn-primary" disabled={status === "submitting"} aria-busy={status === "submitting"}>
                      {status === "submitting" ? <><span className="spinner" aria-hidden="true" /> Submitting…</> : "Submit Registration of Interest"}
                    </button>
                  )}
                </div>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: React.ReactElement<Record<string, unknown>> }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={`f-${id}`}>
        {label} {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      {cloneWithAria(children, id, error, required)}
      {error && <p className="err" id={`e-${id}`}>{error}</p>}
    </div>
  );
}

function cloneWithAria(el: React.ReactElement<Record<string, unknown>>, id: string, error?: string, required?: boolean) {
  return cloneElement(el, { "aria-invalid": error ? true : undefined, "aria-describedby": error ? `e-${id}` : undefined, "aria-required": required || undefined });
}

function Fieldset({ id, legend, required, error, children }: { id: string; legend: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <fieldset className={`field ${error ? "has-error" : ""}`} aria-describedby={error ? `e-${id}` : undefined}>
      <legend>{legend} {required && <span className="req" aria-hidden="true">*</span>}</legend>
      {children}
      {error && <p className="err" id={`e-${id}`}>{error}</p>}
    </fieldset>
  );
}

function Select({ id, value, options, onChange }: { id: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Please choose</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Pill({ type, name, checked, onChange, label }: { type: "radio" | "checkbox"; name?: string; checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className={`pill ${checked ? "is-on" : ""}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

function Check({ id, checked, onChange, error, required, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className={`check ${error ? "has-error" : ""}`}>
      <label>
        <input id={`f-${id}`} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={error ? true : undefined} aria-describedby={error ? `e-${id}` : undefined} />
        <span>{children} {required && <span className="req" aria-hidden="true">*</span>}</span>
      </label>
      {error && <p className="err" id={`e-${id}`}>{error}</p>}
    </div>
  );
}
