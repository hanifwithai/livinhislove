import { readProjects } from "@/lib/projects";
import ProjectShelf from "@/components/ProjectShelf";
import TulisanBacksound from "@/components/TulisanBacksound";

export default function ProjectPage() {
  const { booklets } = readProjects();

  return (
    <main className="project-page" data-testid="project-page" style={{ paddingTop: 72 }}>
      <TulisanBacksound src="/Audio/Secangkir%20Teh.mp3" />
      <ProjectShelf booklets={booklets} />
    </main>
  );
}