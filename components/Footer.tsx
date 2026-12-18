import Link from "next/link";
import { InstagramIcon, MailIcon, WhatsAppIcon, StravaIcon } from "@/components/SocialIcons";

const STRAVA_URL = "https://strava.app.link/Y2CenX6uR8b";
const INSTAGRAM_URL = "https://instagram.com/hanifudinfuadii";
const EMAIL = "framedbyheart@outlook.com";
const WA_URL = "https://wa.me/6285119723762";

const socialLink =
  "inline-flex items-center gap-2 text-sm text-ink hover:text-rust transition-colors";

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
            <ul className="space-y-3">
              <li>
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className={socialLink}>
                  <InstagramIcon className="w-5 h-5 shrink-0 text-teal" />
                  <span className="truncate">@hanifudinfuadii</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={socialLink}>
                  <MailIcon className="w-5 h-5 shrink-0 text-teal" />
                  <span className="truncate">{EMAIL}</span>
                </a>
              </li>
              <li>
                <a href={WA_URL} target="_blank" rel="noopener" className={socialLink}>
                  <WhatsAppIcon className="w-5 h-5 shrink-0 text-teal" />
                  <span className="truncate">0851 1972 3762</span>
                </a>
              </li>
              <li>
                <a href={STRAVA_URL} target="_blank" rel="noopener" className={socialLink}>
                  <StravaIcon className="w-5 h-5 shrink-0 text-[#FC4C02]" />
                  <span className="truncate">Strava — Y2CenX6uR8b</span>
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener" aria-label="Instagram" title="Instagram" className="text-muted hover:text-rust transition-colors">
              <InstagramIcon className="w-5 h-5" />
            </a>
            <a href={`mailto:${EMAIL}`} aria-label="Email" title="Email" className="text-muted hover:text-rust transition-colors">
              <MailIcon className="w-5 h-5" />
            </a>
            <a href={WA_URL} target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp" className="text-muted hover:text-rust transition-colors">
              <WhatsAppIcon className="w-5 h-5" />
            </a>
            <a
              href={STRAVA_URL}
              target="_blank"
              rel="noopener"
              aria-label={`Strava — ${STRAVA_URL}`}
              title={STRAVA_URL}
              className="inline-flex items-center gap-1.5 text-[10px] text-muted hover:text-rust transition-colors"
            >
              <StravaIcon className="w-4 h-4 text-[#FC4C02]" />
              <span>Strava — Y2CenX6uR8b</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
