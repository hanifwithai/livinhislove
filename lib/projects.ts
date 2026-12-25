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
  /** Optional cover photo shown on the front cover after the book opens. */
  coverImage?: string;
  gallery: ProjectImage[];
  /** Gallery renderer. Defaults to the morph gallery. */
  template?: "morph" | "image-player" | "coverflow";
};

const unsplash = (id: string) => ({
  src: `https://images.unsplash.com/${id}?q=80&w=2000&auto=format&fit=crop`,
  thumb: `https://images.unsplash.com/${id}?q=80&w=400&auto=format&fit=crop`,
});

/** Built-in booklet category added by the editorial brief. */
function booklet(
  id: string,
  title: string,
  color: string,
  thickness: number,
  template: ProjectBooklet["template"],
  ids: string[],
  alts: string[],
): ProjectBooklet {
  return {
    id,
    title,
    author: `Booklet · ${title}`,
    color,
    thickness,
    template,
    gallery: ids.map((imageId, i) => ({ ...unsplash(imageId), alt: alts[i] ?? title })),
  };
}

const CATEGORY_BOOKLETS: ProjectBooklet[] = [
  booklet("people-human", "People/Human", "#c2185b", 36, "morph", [
    "photo-1494790108377-be9c29b29330",
    "photo-1500648767791-00dcc994a43e",
    "photo-1506794778202-cad84cf45f1d",
    "photo-1534528741775-53994a69daeb",
    "photo-1517841905240-472988babdf9",
    "photo-1539571696357-5a69c17a67c6",
  ], ["Potret wanita tersenyum", "Potret pria berjaket", "Potret pria berkacamata", "Potret wanita berambut panjang", "Potret wanita dengan latar taman", "Potret pria dengan cahaya lembut"]),
  booklet("fashion", "Fashion Fotografi", "#e91e63", 32, "image-player", [
    "photo-1483985988355-763728e1935b",
    "photo-1490481651871-ab68de25d43d",
    "photo-1509631179647-0177331693ae",
    "photo-1515886657613-9f3515b0c78f",
    "photo-1539109136881-3be0616acf4b",
    "photo-1496747611176-843222e1e57c",
  ], ["Ritsleting jaket denim", "Rak pakaian di toko butik", "Model busana di jalanan", "Foto fashion editorial", "Inspirasi gaya berpakaian", "Aksesori fashion"]),
  booklet("family", "Family", "#ff7043", 40, "morph", [
    "photo-1511895426328-dc8714191300",
    "photo-1529156069898-49953e39b3ac",
    "photo-1516627145497-ae6968895b74",
    "photo-1476703993599-0035a21b17a9",
    "photo-1536640712-4d4c36ff0e4e",
    "photo-1478061653917-455ba7f4a541",
  ], ["Keluarga bercanda bersama", "Keluarga berjalan di alam", "Ibu dan anak bermain", "Momen hangat keluarga", "Keluarga di sore hari", "Keluarga menikmati waktu bersama"]),
  booklet("corporate", "Coorporate", "#1565c0", 30, "coverflow", [
    "photo-1542744173-8e7e53415bb0",
    "photo-1497366216548-37526070297c",
    "photo-1497215728101-856f4ea42174",
    "photo-1519389950473-47ba0277781c",
    "photo-1521737604893-d14cc237f11d",
    "photo-1522071820081-009f0129c71c",
  ], ["Rapat tim di kantor", "Ruang kantor modern", "Ruang kerja terbuka", "Tim berkolaborasi", "Diskusi bisnis", "Presentasi perusahaan"]),
  booklet("sports", "Sports", "#00897b", 38, "image-player", [
    "photo-1461896836934-ffe607ba8211",
    "photo-1552674605-db6ffd4facb5",
    "photo-1571008887538-b36bb32f4571",
    "photo-1546519638-68e109498ffc",
    "photo-1547347298-4074fc3086f0",
    "photo-1517836357463-d25dfeac3438",
  ], ["Pelari di lintasan", "Latihan olahraga", "Pemain basket", "Atlet di lapangan", "Aksi olahraga", "Latihan di gym"]),
  booklet("astrophotography", "Astrophotography", "#311b92", 44, "morph", [
    "photo-1462331940025-496dfbfc7564",
    "photo-1419242902214-272b3f66ee7a",
    "photo-1534796636912-3b95b3ab5986",
    "photo-1502134249126-9f3755a50d78",
    "photo-1543722530-d2c3201371e7",
    "photo-1444703686981-a3abbc4d4fe3",
  ], ["Nebula bintang", "Langit malam berbintang", "Bima sakti di atas gunung", "Galaksi di malam hari", "Rasi bintang", "Langit malam jernih"]),
  booklet("aerial", "Aerial Photography", "#0288d1", 34, "coverflow", [
    "photo-1471958680802-1345a694ba6d",
    "photo-1513558161293-cdaf765ed2fd",
    "photo-1500382017468-9049fed747ef",
    "photo-1569154941061-e231b4725ef1",
    "photo-1560493676-04071c5f467b",
    "photo-1470071459604-3b5ec3a7fe05",
  ], ["Pemandangan udara pantai", "Jalan berkelok dari udara", "Sawah dari ketinggian", "Garis pantai dari drone", "Ladang dari udara", "Kabut di pegunungan"]),
  booklet("botanical", "Botanical", "#2e7d32", 30, "morph", [
    "photo-1490750967868-88aa4486c946",
    "photo-1465146344425-f00d5f5c8f07",
    "photo-1416879595882-3373a0480b5b",
    "photo-1497250681960-ef046c08a56e",
    "photo-1512428813834-c702c7702b78",
    "photo-1501004318641-b39e6451bec6",
  ], ["Bunga sakura", "Bunga matahari", "Daun hijau tropis", "Tanaman hias di pot", "Dedaunan hijau", "Bunga liar"]),
  booklet("food", "Food", "#f57c00", 36, "image-player", [
    "photo-1504674900247-0877df9cc836",
    "photo-1540189549336-e6e99c3679fe",
    "photo-1565299624946-b28f40a0ae38",
    "photo-1567620905732-2d1ec7ab7445",
    "photo-1512621776951-a57141f2eefd",
    "photo-1482049016688-2d3e1b311543",
  ], ["Steak panggang", "Salad segar", "Pizza di meja", "Pancake dengan buah", "Mangkuk sayur", "Sarapan sehat"]),
  booklet("architectural", "Architectural", "#455a64", 42, "coverflow", [
    "photo-1486406146926-c627a92ad1ab",
    "photo-1487958449943-2429e8be8625",
    "photo-1511818966892-d7d671e672a2",
    "photo-1481253127861-534498168948",
    "photo-1494526585095-c41746248156",
    "photo-1518005020951-eccb494ad742",
  ], ["Gedung pencakar langit", "Fasad bangunan geometris", "Arsitektur modern", "Gedung dari sudut rendah", "Rumah minimalis", "Interior luas"]),
  booklet("birthday-event", "Birthday Event", "#d81b60", 34, "morph", [
    "photo-1464349153735-7db50ed83c84",
    "photo-1530103862676-de8c9debad1d",
    "photo-1464366400600-7168b8af9bc3",
    "photo-1513151233558-d860c5398176",
    "photo-1478146896981-b80fe463b330",
    "photo-1511795409834-ef04bbd61622",
  ], ["Pesta ulang tahun", "Kue ulang tahun", "Dekorasi pesta", "Balon warna-warni", "Kembang api pesta", "Hadiah ulang tahun"]),
  booklet("graduation", "Graduation", "#6a1b9a", 38, "image-player", [
    "photo-1523580494863-6f3031224c94",
    "photo-1541339907198-e08756dedf3f",
    "photo-1564981797816-1043664bf78d",
    "photo-1627556704302-624286467c65",
    "photo-1517486808906-6ca8b3f04846",
    "photo-1523240795612-9a054b0db644",
  ], ["Wisudawan toga dilempar", "Wisuda di kampus", "Foto kelulusan", "Wisudawan tersenyum", "Toga wisuda", "Mahasiswa berfoto bersama"]),
  booklet("cultural", "CulturaL", "#ef6c00", 32, "morph", [
    "photo-1533174072545-7a4b6ad7a6c3",
    "photo-1514525253161-7a46d19cd819",
    "photo-1516450360452-9312f5e86fc7",
    "photo-1531123897727-8f129e1688ce",
    "photo-1518998053901-5348d3961a04",
    "photo-1564399579883-451a5d44ec08",
  ], ["Pertunjukan konser", "Festival budaya", "Pertunjukan tari", "Tradisi budaya lokal", "Pasar seni budaya", "Tarian tradisional"]),
];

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
    template: "coverflow",
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop",
        alt: "Danau gunung di saat fajar",
      },
      {
        src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop",
        alt: "Jalur hutan",
      },
      {
        src: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=400&auto=format&fit=crop",
        alt: "Pasir terumbu karang",
      },
      {
        src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop",
        alt: "Tebing pantai",
      },
      {
        src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=2000&auto=format&fit=crop",
        thumb: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400&auto=format&fit=crop",
        alt: "Pemandangan lembah",
      },
    ],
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

const CATEGORY_BOOKLETS_BY_ID: Record<string, ProjectBooklet> = Object.fromEntries(
  CATEGORY_BOOKLETS.map((b) => [b.id, b]),
);

export function readProjects(): ProjectsData {
  try {
    if (!fs.existsSync(FILE)) {
      return { booklets: { ...DEFAULT_BOOKLETS, ...CATEGORY_BOOKLETS_BY_ID } };
    }
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8")) as Partial<ProjectsData>;
    const booklets: Record<string, ProjectBooklet> = {
      ...DEFAULT_BOOKLETS,
      ...CATEGORY_BOOKLETS_BY_ID,
    };
    for (const [id, b] of Object.entries(parsed.booklets ?? {})) {
      booklets[id] = {
        id,
        title: b?.title ?? id,
        author: b?.author ?? "",
        color: b?.color ?? "#8a5a4d",
        thickness: b?.thickness,
        coverImage: b?.coverImage,
        template: b?.template ?? "morph",
        gallery: Array.isArray(b?.gallery) ? b.gallery : [],
      };
    }
    return { booklets };
  } catch {
    return { booklets: { ...DEFAULT_BOOKLETS, ...CATEGORY_BOOKLETS_BY_ID } };
  }
}

export function writeProjects(data: ProjectsData): void {
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data project tidak dapat disimpan karena filesystem read-only.");
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}
