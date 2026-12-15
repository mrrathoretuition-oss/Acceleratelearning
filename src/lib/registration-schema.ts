import { z } from "zod";
import { getProgramme, programmeIds } from "@/config/programmes";
import { interestLevels, teachingDays, teachingTimes } from "@/config/site";

export const PHONE_PATTERN = /^\+?[0-9 ()-]{10,20}$/;

export function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return PHONE_PATTERN.test(value.trim()) && digits.length >= 10 && digits.length <= 15;
}

const trimmed = (max: number) => z.string().trim().max(max);
const required = (max: number, msg: string) => trimmed(max).min(1, msg);

export const registrationSchema = z
  .object({
    submissionKey: z.string().uuid(),
    programmeId: z.enum(programmeIds),

    parentName: required(120, "Please enter your full name."),
    parentEmail: trimmed(200).email("Please enter a valid email address."),
    parentPhone: trimmed(30).refine(isValidPhone, "Please enter a valid telephone number."),
    contactMethod: z.enum(["Email", "Telephone"], { message: "Please choose a contact method." }),

    studentName: required(120, "Please enter your child's full name."),
    yearGroup: required(40, "Please choose a school year."),
    workingGrade: required(40, "Please choose a working grade."),
    examBoard: required(60, "Please choose an examination board."),
    school: trimmed(160).optional().default(""),

    supportAreas: z.array(trimmed(80)).min(1, "Please choose at least one area.").max(12),
    comments: trimmed(2000).optional().default(""),

    preferredDays: z.array(z.enum(teachingDays)).min(1, "Please choose at least one day."),
    preferredTimes: z.array(z.enum(teachingTimes)).min(1, "Please choose at least one time."),
    interestLevel: z.enum(interestLevels, { message: "Please choose an option." }),

    consentOnBehalf: z.literal(true, { message: "Please confirm this to continue." }),
    consentPrivacy: z.literal(true, { message: "Please confirm this to continue." }),
    consentMarketing: z.boolean().default(false),

    // Honeypot: real people never fill this in.
    website: z.string().max(0).optional().default(""),
  })
  .superRefine((data, ctx) => {
    const p = getProgramme(data.programmeId);
    if (!p) return;
    const { yearGroups, workingGrades, examBoards, supportAreas } = p.registration;
    if (!yearGroups.includes(data.yearGroup))
      ctx.addIssue({ code: "custom", path: ["yearGroup"], message: "Please choose a school year." });
    if (!workingGrades.includes(data.workingGrade))
      ctx.addIssue({ code: "custom", path: ["workingGrade"], message: "Please choose a working grade." });
    if (!examBoards.includes(data.examBoard))
      ctx.addIssue({ code: "custom", path: ["examBoard"], message: "Please choose an examination board." });
    data.supportAreas.forEach((a, i) => {
      if (!supportAreas.includes(a))
        ctx.addIssue({ code: "custom", path: ["supportAreas", i], message: "Unknown area." });
    });
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.output<typeof registrationSchema>;

/** Field groups per step, used by the client to validate one step at a time. */
export const stepFields: (keyof RegistrationData)[][] = [
  ["parentName", "parentEmail", "parentPhone", "contactMethod"],
  ["studentName", "yearGroup", "workingGrade", "examBoard", "school"],
  ["supportAreas", "comments"],
  ["preferredDays", "preferredTimes", "interestLevel"],
  ["consentOnBehalf", "consentPrivacy", "consentMarketing"],
];
