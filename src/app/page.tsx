import Disco from "@/components/Disco";
import Flashback from "@/components/Flashback";
import Links from "@/components/Links";
import ProjectCard from "@/components/ProjectCard";
import { goodbye, me, personal, projects, work } from "@/content";

/** Turns "a *b* c" into a, italic b, c. */
const italics = (text: string) =>
  text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

export default function Home() {
  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Disco />
      <main>
        <section id="open">
          <div className="stage">
            <div id="name">
              <h1>{me.name}</h1>
              <p>
                {me.intro}
                <span className="reach">
                  {me.reach} <Links />
                </span>
              </p>
            </div>
          </div>
        </section>

        <section id="projects" className="wrap" aria-label="Projects">
          <Flashback />
          <div className="cards">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>

        <section id="work" className="wrap">
          <h2>Work</h2>
          <ul>
            {work.map((job) => (
              <li key={job.place}>
                <h3>{job.place}</h3>
                <span>{job.when}</span>
                <p>{job.role}</p>
                {job.did && <p className="soft">{job.did}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section id="personal" className="wrap">
          <h2>{personal.title}</h2>
          <ul>
            {personal.hobbies.map((h) => (
              <li key={h.name}>
                <h3>{h.name}</h3>
                {h.note && <p className="soft">{italics(h.note)}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section id="hello" className="wrap">
          <h2>{goodbye.title}</h2>
          <p>{goodbye.line}</p>
          <Links named />
        </section>
      </main>
    </>
  );
}
