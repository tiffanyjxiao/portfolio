import Image from "next/image";
import type { Project } from "@/content";
import Glass from "./Glass";
import TrainPanel from "./TrainPanel";

export default function ProjectCard({ project: p }: { project: Project }) {
  const inside = (
    <>
      <div className="shot">
        {p.image === "gradient" ? (
          <div className="gradient" />
        ) : p.image === "train" ? (
          <TrainPanel label={p.alt ?? p.name} />
        ) : (
          <Image src={p.image} alt={p.alt ?? ""} sizes="(max-width: 820px) 100vw, 33vw" quality={88} placeholder="blur" />
        )}
        {p.status && (
          <Glass className="tag status" bezel={16} bend={44} blur={3}>
            {p.status}
          </Glass>
        )}
        {p.href && (
          <Glass className="tag" bezel={16} bend={44} blur={3}>
            Open {p.name}
            <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
              <path d="M2 11 11 2M4 2h7v7" />
            </svg>
          </Glass>
        )}
      </div>
      <h3>{p.name}</h3>
      <p>{p.line}</p>
      <p className="small">{p.meta}</p>
    </>
  );
  return p.href ? (
    <a className="card" id={p.id} href={p.href}>
      {inside}
    </a>
  ) : (
    <article className="card" id={p.id}>
      {inside}
    </article>
  );
}
