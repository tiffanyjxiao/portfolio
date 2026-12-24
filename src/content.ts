// Every word on the site lives here. Edit this file to change the copy.
import type { StaticImageData } from "next/image";
import flashbackJoin from "../public/img/flashback-join.webp";
import flashbackBest from "../public/img/flashback-best-shots.webp";
import flashbackMoment from "../public/img/flashback-moment.webp";
import hurricane from "../public/img/hurricane.webp";

export const me = {
  name: "Tiffany Xiao",
  intro: "I’m a computer science student at Penn.",
  reach: "Reach me at:",
  description:
    "Tiffany Xiao is a computer science student at Penn who builds web apps, front to back.",
  linkedin: "https://www.linkedin.com/in/tiffanyjxiao",
  github: "https://github.com/tiffanyjxiao",
  email: "tiffanyx@engineering.upenn.edu",
};

export const flashback = {
  name: "Flashback",
  line: "A shared album that finds the group’s best photos.",
  about:
    "Everyone at the party adds their photos from one link. The ones people like rise to Best Shots, so nobody has to scroll through 1,204 pictures to find the good one.",
  status: "In progress",
  stack: "Designed and built solo with Next.js, TypeScript and Supabase",
  // left, center, right
  screens: [
    { src: flashbackJoin, alt: "Flashback’s invitation screen for a Spring Formal album" },
    { src: flashbackBest, alt: "Flashback’s Best Shots tab: 186 best shots from 1,204 photos" },
    { src: flashbackMoment, alt: "Flashback picking the best of seven similar photos" },
  ],
};

export type Project = {
  id: string;
  name: string;
  line: string;
  meta: string;
  /** a picture, Task4Impact's animated panel, or a plain gradient */
  image: StaticImageData | "train" | "gradient";
  /** describes the picture; not needed for a gradient */
  alt?: string;
  /** a small label on the picture, for projects without a link */
  status?: string;
  href?: string;
};

export const projects: Project[] = [
  {
    id: "nook",
    name: "Nook",
    line: "A rainy little window for every corner of your life.",
    meta: "Next.js, Leaflet, Web Audio",
    image: "gradient",
    status: "In progress",
  },
  {
    id: "task4impact",
    name: "Task4Impact",
    line: "Describe a project and get a map of who does what.",
    meta: "React UI, with a Hack4Impact team",
    image: "train",
    alt: "Task4Impact’s welcome page with a pixel-art train at a station",
    href: "https://hackintroproject.web.app",
  },
  {
    id: "hurricane",
    name: "Hurricane damage, from space",
    line: "A model that reads satellite images and maps the damage.",
    meta: "Computer vision, MIT Beaver Works",
    image: hurricane,
    alt: "A coastal neighborhood from above after a hurricane: splintered houses, stranded boats and torn roofs",
  },
];

export const work = [
  {
    place: "RTX BBN Technologies",
    role: "Software engineer intern",
    when: "2026",
    did: "Interface components for a guided mode that walks people through complex planning software.",
  },
  {
    place: "MIT Beaver Works",
    role: "Student researcher",
    when: "2025",
    did: "Led a team of eight training a damage-detection model on 4,000+ satellite images.",
  },
  {
    place: "Acton Institute of Computer Science",
    role: "Programming instructor",
    when: "2024–26",
    did: "Taught Scratch online at a nonprofit reaching students in 34 states and 13 countries.",
  },
  { place: "Hack4Impact at Penn", role: "Education chair", when: "Now", did: "" },
];

export const personal = {
  title: "Off the clock",
  // `note` is optional. *Stars* make italics, and links are [words](https://address).
  hobbies: [
    { name: "Fashion", note: "Ballet flats and midi skirts" },
    { name: "Sketching", note: "Textured sketchbooks and juicy black pens" },
    { name: "Photography", note: "Canon SX740 HS / Fujifilm QuickSnap (35mm)" },
    { name: "Literature", note: "Current favorite: [*The Correspondent*](https://www.goodreads.com/en/book/show/223001257-the-correspondent)" },
    { name: "Architecture", note: "Watching [Architectural Digest](https://www.youtube.com/@Archdigest)" },
  ],
};

export const goodbye = {
  title: "The floor is yours",
  line: "Let’s make something shine.",
};
