import type { Programme } from "./programmes";

type ProgrammeId = Programme["id"];

/**
 * Real results and messages, taken from Accelerate Learning's own booking site
 * (book.accelerate-learning.co.uk, "Results day 2026"), where names, faces and
 * personal details were already blurred. Captions match that site.
 * Only add genuine screenshots with personal details removed.
 */
export type Result = {
  image: string;
  width: number;
  height: number;
  alt: string;
  headline: string;
  detail: string;
  /** Programmes this result relates to. Empty = shown on the welcome page only. */
  programmes: ProgrammeId[];
};

export const resultsNote =
  "Real results and messages from past Accelerate Learning students and parents, shared with names and personal details blurred. Every student is different, and no grade is guaranteed.";

export const results: Result[] = [
  {
    image: "/results/medicine-kcl-results.webp",
    width: 560, height: 693,
    alt: "Student holding her A-level results statement, personal details blurred",
    headline: "Medicine, King’s College London",
    detail: "Four A grades",
    programmes: [],
  },
  {
    image: "/results/dentistry-sheffield-offer.webp",
    width: 560, height: 912,
    alt: "WhatsApp screenshot: placed at University of Sheffield to study Dental Surgery, followed by the student's thanks",
    headline: "Dental Surgery, University of Sheffield",
    detail: "A*AA, including an A* in Chemistry",
    programmes: ["alevel-chemistry"],
  },
  {
    image: "/results/astar-maths-results.webp",
    width: 640, height: 368,
    alt: "Results statement: Chemistry A, Mathematics A*, Physics A",
    headline: "Biomedical Engineering, UCL",
    detail: "A* Maths · A Chemistry · A Physics",
    programmes: ["alevel-maths", "alevel-chemistry"],
  },
  {
    image: "/results/student-confidence-message.webp",
    width: 560, height: 733,
    alt: "WhatsApp message from a student saying her teacher helped improve her confidence in chemistry",
    headline: "“You have really helped improve my confidence”",
    detail: "A*AA student",
    programmes: ["alevel-chemistry"],
  },
  {
    image: "/results/parent-recommend-message.webp",
    width: 560, height: 622,
    alt: "WhatsApp message from a parent saying she will recommend Accelerate Learning to many parents",
    headline: "“Will definitely recommend”",
    detail: "Parent of a Year 13 student",
    programmes: [],
  },
];

export const resultsFor = (id: ProgrammeId) => results.filter((r) => r.programmes.includes(id));
