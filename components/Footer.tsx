import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper-deep mt-auto" aria-label="Footer">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full border border-line flex items-center justify-center text-[10px] font-bold">✳</span>
              <div className="hidden sm:block">
                <strong className="text-sm font-serif">Aksara</strong><em className="text-sm font-serif italic text-rust">kasih</em>
              </div>
            </div>
            <p className="text-sm text-muted leading-relaxed max-w-xs">
              Novel, catatan harian, dan cerita yang tinggal lebih lama. Ditulis pelan-pelan, dibaca dengan tenang.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">Karya</h4>
            <ul className="space-y-2">
              <li><Link href="/novel" className="text-sm text-ink hover:text-rust transition-colors">Novel Terbit</Link></li>
              <li><Link href="/tulisan" className="text-sm text-ink hover:text-rust transition-colors">Tulisan Harian</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">Kontak</h4>
            <ul className="space-y-2">
              <li>
                <a href="https://instagram.com/hanifudinfuadii" target="_blank" rel="noopener" className="text-sm text-teal hover:text-rust underline underline-offset-2 transition-colors">
                  Instagram: @hanifudinfuadii
                </a>
              </li>
              <li>
                <a href="mailto:framedbyheart@outlook.com" className="text-sm text-teal hover:text-rust underline underline-offset-2 transition-colors">
                  Email: framedbyheart@outlook.com
                </a>
              </li>
              <li>
                <a href="https://wa.me/6285119723762" target="_blank" rel="noopener" className="text-sm text-teal hover:text-rust underline underline-offset-2 transition-colors">
                  WA: 0851 1972 3762
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">Newsletter</h4>
            <p className="text-sm text-muted max-w-xs mb-3">Dapatkan catatan baru dan kabar tentang karya yang sedang tumbuh.</p>
          </div>
        </div>
        <div className="border-t border-line pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] text-muted/60">© {new Date().getFullYear()} Aksara Kasih</p>
          <div className="flex gap-4">
            <a href="https://instagram.com/hanifudinfuadii" target="_blank" rel="noopener" className="text-[10px] text-muted hover:text-rust transition-colors">Instagram</a>
            <a href="mailto:framedbyheart@outlook.com" className="text-[10px] text-muted hover:text-rust transition-colors">Email</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
