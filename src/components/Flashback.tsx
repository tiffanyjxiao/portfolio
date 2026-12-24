import Image from "next/image";
import { flashback } from "@/content";

export default function Flashback() {
  return (
    <article className="spotlight" id="flashback">
      <div className="spotlight-text">
        <h2>{flashback.name}</h2>
        <p className="lead">{flashback.line}</p>
        <p>{flashback.about}</p>
        <p className="small">
          {flashback.stack}.
          <br />
          {flashback.status}
        </p>
      </div>
      <div className="phones">
        {flashback.screens.map((s) => (
          <div className="phone" key={s.alt}>
            <Image src={s.src} alt={s.alt} sizes="(max-width: 820px) 46vw, 300px" quality={88} placeholder="blur" />
          </div>
        ))}
      </div>
    </article>
  );
}
