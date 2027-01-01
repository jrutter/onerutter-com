import type { Metadata } from "next";
import Link from "next/link";
import { LabCard, labTones } from "@/components/lab-card";
import { getProjects, type Project } from "@/lib/projects";

export const metadata: Metadata = {
  title: "The Lab",
  description: "Things Jake Rutter is building, testing, and learning from. Side projects from the lab.",
  alternates: { canonical: "/lab" },
  openGraph: {
    url: "https://onerutter.com/lab",
    title: "The Lab — Jake Rutter",
    description: "Things I'm building, testing, and learning from.",
  },
};

const sections: { id: string; heading: string; match: (project: Project) => boolean }[] = [
  { id: "lab-live", heading: "Live", match: (project) => project.status === "live" },
  {
    id: "lab-building-experiments",
    heading: "Building + Experiments",
    match: (project) => project.status === "building" || project.status === "experiment",
  },
  { id: "lab-ideas", heading: "Ideas", match: (project) => project.status === "placeholder" },
];

export default function LabPage() {
  const projects = getProjects();

  return (
    <main id="content">
      <div className="wrap">
        <header className="page-head">
          <p className="kicker">Side projects</p>
          <h1 className="title">The Lab</h1>
          <p className="deck">Things I&apos;m building, testing, and learning from.</p>
        </header>

        <div className="essay">
          <p>
            This is where I tinker. Some of these are experiments that turned into real products. Some are weekly builds
            I spin up to learn something specific or test whether an idea has legs. None of them are finished —
            that&apos;s the point. The goal is to stay hands-on, keep building, and let the best ideas grow from there.
          </p>
          <p>
            Love to collaborate with other people — if you have ideas, <Link href="/hello">get in touch</Link>.
          </p>
        </div>

        {sections.map((section) => {
          const items = projects.filter(section.match);
          if (items.length === 0) return null;
          const tones = labTones(items.length);

          return (
            <section key={section.id} className="lab-section" aria-labelledby={section.id}>
              <h2 className="kicker" id={section.id}>
                {section.heading}
              </h2>
              <ul className="lab-grid">
                {items.map((project, index) => (
                  <li key={project.slug}>
                    <LabCard project={project} tone={tones[index]} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
