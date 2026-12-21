import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), ".data", "projects.json");

export type ProjectImage = {
  src: string;
  thumb?: string;
  alt?: string;
};

export type ProjectBooklet = {
  id: string;
  title: string;
  author: string;
  color: string;
  thickness?: number;
  gallery: ProjectImage[];
  /** Gallery renderer. Defaults to the morph gallery. */
  template?: "morph" | "image-player";
};

export type ProjectsData = {
  booklets: Record<string, ProjectBooklet>;
};

const DEFAULT_BOOKLETS: Record<string, ProjectBooklet> = {
  wedding: {
    id: "wedding",
    title: "Wedding",
    author: "Booklet · Wedding",
    color: "#5b6248",
    thickness: 38,
    gallery: [],
  },
  street: {
    id: "street",
    title: "Street",
    author: "Booklet · Street Photography",
    color: "#2f3a4a",
    thickness: 34,
    template: "image-player",
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=400&auto=format&fit=crop",
        alt: "Pedestrians walking along a city sidewalk",
      },
      {
        src: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=400&auto=format&fit=crop",
        alt: "Street corner in an old city",
      },
      {
        src: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=400&auto=format&fit=crop",
        alt: "City architecture seen from the street",
      },
      {
        src: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=400&auto=format&fit=crop",
        alt: "City skyline at dusk",
      },
      {
        src: "https://images.unsplash.com/photo-1444723121867-7a241cacace9?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1444723121867-7a241cacace9?q=80&w=400&auto=format&fit=crop",
        alt: "Street market with goods and vendors",
      },
    ],
  },
  outdoor: {
    id: "outdoor",
    title: "Outdoor",
    author: "Booklet · Outdoor",
    color: "#b5452f",
    thickness: 28,
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop",
        alt: "Sun rays through a forest",
      },
      {
        src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop",
        alt: "Snow-capped mountain peak at night",
      },
      {
        src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=400&auto=format&fit=crop",
        alt: "Mountain reflected in a still lake",
      },
      {
        src: "https://images.unsplash.com/photo-1533210927269-35b9f871d09f?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1533210927269-35b9f871d09f?q=80&w=400&auto=format&fit=crop",
        alt: "Aerial view of green hills",
      },
      {
        src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=400&auto=format&fit=crop",
        alt: "Orange wildflower field",
      },
      {
        src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop",
        alt: "Tropical beach with clear water",
      },
    ],
  },
  portrait: {
    id: "portrait",
    title: "Portrait",
    author: "Booklet · Portrait",
    color: "#e3d7b8",
    thickness: 52,
    gallery: [],
  },
  landscape: {
    id: "landscape",
    title: "Landscape",
    author: "Booklet · Landscape",
    color: "#1f4e79",
    thickness: 48,
    gallery: [],
  },
};

export function readProjects(): ProjectsData {
  try {
    if (!fs.existsSync(FILE)) return { booklets: { ...DEFAULT_BOOKLETS } };
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8")) as Partial<ProjectsData>;
    const booklets: Record<string, ProjectBooklet> = { ...DEFAULT_BOOKLETS };
    for (const [id, b] of Object.entries(parsed.booklets ?? {})) {
      booklets[id] = {
        id,
        title: b?.title ?? id,
        author: b?.author ?? "",
        color: b?.color ?? "#8a5a4d",
        thickness: b?.thickness,
        template: b?.template ?? "morph",
        gallery: Array.isArray(b?.gallery) ? b.gallery : [],
      };
    }
    return { booklets };
  } catch {
    return { booklets: { ...DEFAULT_BOOKLETS } };
  }
}

export function writeProjects(data: ProjectsData): void {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}
