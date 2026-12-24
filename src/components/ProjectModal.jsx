import { ArrowUpRight } from "lucide-react";
import ProtectedImage from "./ProtectedImage";

/* Sites that have a screenshot in /public/projects/ */
const SCREENSHOTS = [
  "ritewaytitlepawn",
  "truevoltageal",
  "atlasroofingal",
  "titansoftimber",
  "burnettebuilds",
  "rigidexteriorsbhm",
  "flemingsclean",
  "benerinres",
  "prestigetireandautollc",
];

/* Projects to leave out of the showcase */
const HIDDEN = /culbert/i;

function getImage(project) {
  const address = `${project.domain ?? ""} ${project.link ?? ""}`.toLowerCase();
  const match = SCREENSHOTS.find((site) => address.includes(`${site}.com`));
  return match ? `/projects/${match}.webp` : project.image;
}

function ProjectCard({ project }) {
  const image = getImage(project);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-surface border border-line hover:border-accent/60 hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-line">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-accent/70" />
          <span className="w-2 h-2 rounded-full bg-line" />
          <span className="w-2 h-2 rounded-full bg-line" />
        </div>
        <span className="font-mono text-[11px] text-faint truncate">
          {project.domain}
        </span>
      </div>

      {image && (
        <ProtectedImage
          src={image}
          alt={`${project.name} website`}
          className="w-full aspect-[1525/695] border-b border-line"
        />
      )}

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="font-display text-lg text-text">{project.name}</h3>

        {project.stack?.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="font-mono text-[11px] text-muted bg-bg border border-line rounded-lg px-2.5 py-1"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}

        <a
          href={project.link}
          target="_blank"
          rel="noreferrer"
          className="mt-auto self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent hover:text-white transition-colors"
        >
          View Website
          <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

export default function ProjectShowcase({ projects = [] }) {
  const visible = projects.filter(
    (project) => !HIDDEN.test(`${project.name} ${project.domain}`),
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((project) => (
        <ProjectCard key={project.name} project={project} />
      ))}
    </div>
  );
}
