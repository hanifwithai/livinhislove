import { readProjects } from "@/lib/projects";
import ProjectShelf from "@/components/ProjectShelf";

export default function ProjectPage() {
  const { booklets } = readProjects();

  return (
    <main className="project-page" data-testid="project-page" style={{ paddingTop: 72 }}>
      <ProjectShelf booklets={booklets} />
    </main>
  );
}