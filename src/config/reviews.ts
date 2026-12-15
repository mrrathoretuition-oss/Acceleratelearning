/**
 * Real reviews of Accelerate Learning, copied word for word from
 * https://uk.trustpilot.com/review/accelerate-learning.co.uk (read 15 Dec 2026).
 *
 * Only genuine, published reviews belong here. A review is linked to a
 * programme only when it clearly names that subject and level; the rest are
 * shown as general reviews. They describe earlier Accelerate Learning tuition,
 * not these 2027 programmes, and the site says so.
 */
import type { Programme } from "./programmes";

export type Review = {
  title: string;
  text: string;
  name: string;
  rating: number; // 1–5
  date: string; // ISO date published on Trustpilot
  programmes: Programme["id"][]; // empty = general review
};

export const trustpilot = {
  url: "https://uk.trustpilot.com/review/accelerate-learning.co.uk",
  trustScore: 4.4,
  reviewCount: 12,
  checkedOn: "2026-12-15",
};

export const reviewsNote =
  "Reviews from Trustpilot describe students' and parents' experiences of Accelerate Learning's earlier tuition. Individual results vary.";

export const reviews: Review[] = [
  {
    title: "Under Sundeep's guidance at Accelerate…",
    text: "Under Sundeep's guidance at Accelerate Learning, my son's GCSE math performance improved significantly, progressing from a Grade 6 to an impressive Grade 8 within just 9 months. Sundeep's commitment to ensuring consistent learning played a crucial role in this remarkable achievement. Sundeep fostered a positive atmosphere that facilitated effective learning. Moreover, his responsiveness to emails demonstrated a strong commitment to communication and support. I highly recommend Accelerate Learning for their excellent teaching and supportive approach.",
    name: "Aman Matharu",
    rating: 5,
    date: "2024-01-04",
    programmes: ["gcse-maths"],
  },
  {
    title: "Helped me with A-level maths!",
    text: "The tutor I was assigned was really friendly and was able to help me focus specifically on my weaknesses and help me improve my grades. The tuition was run well, and it was easy to communicate with everyone.",
    name: "Ranveer Singh",
    rating: 5,
    date: "2025-09-26",
    programmes: ["alevel-maths"],
  },
  {
    title: "Amazing A level maths class",
    text: "I found the maths a level classes so helpful. The breakdown of each topic and mini assessments and the end of each topic helped me consolidate my learning. There resource section helped me select the topics I needed help on seamlessly. I also felt very comfortable learning in a small group setting, it much more interactive than I thought. Also could go back to the recordings at anytime to review the lessons. I am now of to study Maths at the University of Leicester",
    name: "Paige Nicholls",
    rating: 5,
    date: "2024-01-04",
    programmes: ["alevel-maths"],
  },
  {
    title: "So so helpful",
    text: "I used to struggle in maths and fall behind in class, so I took a chance on small group teaching (because it was so much cheaper than 1-1 tutors) and it has been so helpful! The sessions have been so interactive and I fully understand each topic covered in class, to the point where I went from Bs to A*s in A-level maths. I'm honestly so grateful and would recommend to anybody that is in need of a boost.",
    name: "Rhodie Ferrer",
    rating: 5,
    date: "2024-01-05",
    programmes: ["alevel-maths"],
  },
  {
    title: "Clear teaching, highly supportive and reliable",
    text: "I’ve had an amazing experience getting tutored for chemistry and maths. The lessons are very well structured; going through content and loads of practise questions to apply the knowledge. This also massively helped me during my year 12 mocks as I had familiarised myself with the exam techniques learned in the live sessions and it allowed me to solve questions quicker and in time which resulted in an A* in chemistry (I was previously working at a grade B). And I also appreciate how supportive my tutor is, even outside of lessons, anytime I’m confused with a question, they reply quickly and make sure to go over it in the live session. He’s always happy to go over any topic I’d like to focus on that day which is incredibly helpful.",
    name: "sidhant",
    rating: 5,
    date: "2025-06-16",
    programmes: ["alevel-chemistry"],
  },
  {
    title: "it has been really helpful",
    text: "it has been really helpful especially when we do the same topics ahead of my lessons at school! they offered an organic chemistry masterclass and many of the aspects covered in it came up in my mock (which helped me to get an A*), i’m finding the lessons good so far as i feel comfortable asking questions when i’m confused",
    name: "li.",
    rating: 5,
    date: "2025-07-23",
    programmes: ["alevel-chemistry"],
  },
  {
    title: "A valuable opportunity to learn",
    text: "I’ve been doing the Group Chemistry sessions for a month and I have found them really helpful. We were able to learn about aspects of the curriculum that are generally briefly taught by teachers at school, which immensely helped me in my understanding of the topics.\n\nI was also able to identify a lot of areas of Chemistry in which I was struggling (before going through it in tuition). Even topics in which I thought I was good at turned out to be something I needed to improve. This was really important because if I were to write an exam, thinking that I was confident on the topic, I would have performed really poorly.\n\nBecause of this, I am really grateful for Accelerated Learning, where I can make mistakes, learn from them, and be more confident when it comes to exams and at school.",
    name: "Hima",
    rating: 5,
    date: "2025-03-27",
    programmes: ["alevel-chemistry"],
  },
  {
    title: "Took my grade from a D to an A",
    text: "Very organised lesson structure, but also adaptability to what you want to learn in lessons and a high quality of resources available to you, took me from a D to an A",
    name: "Isher Singh",
    rating: 5,
    date: "2025-05-22",
    programmes: [],
  },
  {
    title: "Best tutoring ever!!",
    text: "I took a chance on group classes given it was significantly cheaper than one to one tuition and I'm so glad that I did! I had a really positive experience with Accelerate Learning. The teacher's expertise and passion for Maths truly stood out, delivering a world-class educational experience.",
    name: "Stephanie",
    rating: 5,
    date: "2024-01-05",
    programmes: [],
  },
  {
    title: "very good",
    text: "During my time learning, I have been able to understand topics a lot better than before which was very helpful when needed to apply this knowledge towards schoolwork and tests. The environment during lessons is very comfortable, when I may find something difficult, asking for further explanations and assistance is no problem. The overall teaching is very pleasing and brings a clear understanding of topics.",
    name: "Harshdeep Kaur",
    rating: 4,
    date: "2024-01-02",
    programmes: [],
  },
];

export function reviewsFor(id: Programme["id"]) {
  return reviews.filter((r) => r.programmes.includes(id));
}
export const generalReviews = reviews.filter((r) => r.programmes.length === 0);
