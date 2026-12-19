"use client"

import * as React from "react"

export type ValeLink = { label: string; href: string }
export type ValeContactIcon = "instagram" | "mail" | "whatsapp" | "strava"
export type ValeContact = { label: string; href: string; icon: ValeContactIcon }

export type ValeWaitlistFooterProps = {
  height?: number | string
  brand?: string
  mark?: React.ReactNode
  headline?: string
  subline?: string
  cta?: string
  placeholder?: string
  submitLabel?: string
  doneHeadline?: string
  doneLabel?: string
  doneSubline?: string
  contactTitle?: string
  contactLine?: string
  links?: [ValeLink, ValeLink]
  contacts?: ValeContact[]
  onJoin?: (email: string) => void | Promise<void>
  art?: Partial<typeof ART>
  className?: string
}

export const SITE = "/vale-footer/"

export const ART = {
  sky: "sky.webp",
  land: "land.webp",
  hiker: { src: "hiker.webp", w: 277, h: 720, x: 0.488, y: 0.86, hh: 0.2 },
  tufts: [
    { src: "tuft-0.webp", w: 425, h: 371, x: 0.1, y: 0.99, hh: 0.27, d: 0 },
    { src: "tuft-5.webp", w: 433, h: 325, x: 0.9, y: 0.99, hh: 0.25, d: 1.3 },
    { src: "tuft-1.webp", w: 415, h: 331, x: 0.31, y: 0.93, hh: 0.12, d: 2.1 },
    { src: "tuft-2.webp", w: 426, h: 370, x: 0.585, y: 0.885, hh: 0.085, d: 0.6 },
  ],
}

const INK = "#0f1410"
const CARD_TEXT = "#141a15"
const CARD_MUTED = "#4a524b"
const ERR = "#b3261e"

export type JoinPhase = "idle" | "open" | "sending" | "done"

export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim())
}

export function submitStep(phase: JoinPhase, value: string): { phase: JoinPhase; error: string; send: boolean } {
  if (phase === "idle") return { phase: "open", error: "", send: false }
  if (phase !== "open") return { phase, error: "", send: false }
  const v = value.trim()
  if (!v) return { phase: "open", error: "Tambahkan email untuk berlangganan.", send: false }
  if (!isEmail(v)) return { phase: "open", error: "Format email belum benar.", send: false }
  return { phase: "sending", error: "", send: true }
}

export function maskEmail(v: string): string {
  const [user, domain] = v.trim().split("@")
  if (!domain) return v
  const u = user.length <= 2 ? user[0] + "•" : user[0] + "•••" + user[user.length - 1]
  return u + "@" + domain
}

const CSS =
  ".vwf-root{position:relative;width:100%;overflow:hidden;container-type:size;isolation:isolate;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:var(--vwf-text);-webkit-font-smoothing:antialiased}" +
  ".vwf-root *{box-sizing:border-box}" +
  ".vwf-root img{max-width:none;display:block;user-select:none;-webkit-user-drag:none;pointer-events:none}" +
  ".vwf-scene{--vwf-top:14;--vwf-feet:.84;--vwf-hs:1;position:absolute;left:50%;top:calc(var(--vwf-top)*1cqh);bottom:0;width:min(100cqw,calc((100cqh - var(--vwf-top)*1cqh)*2));transform:translateX(-50%);container-type:size;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}" +
  ".vwf-build{position:absolute;inset:0;opacity:0;transform:translateY(18px) scale(1.03);filter:blur(6px);transition:opacity 1.2s cubic-bezier(.22,.7,.2,1),transform 1.6s cubic-bezier(.22,.7,.2,1),filter 1.2s cubic-bezier(.22,.7,.2,1)}" +
  ".vwf-root[data-in] .vwf-build{opacity:1;transform:none;filter:none}" +
  ".vwf-canvas{position:absolute;left:50%;width:max(100cqw,150cqh);aspect-ratio:3/2;top:max(calc(var(--vwf-feet)*100cqh - max(57.333cqw,86cqh)),calc(9cqh - max(20cqw,30cqh)));transform:translateX(-50%)}" +
  ".vwf-par{position:absolute;inset:0;will-change:transform}" +
  ".vwf-sky{transform:translate3d(calc(var(--vx,0)*-5px),calc(var(--vy,0)*-3px),0)}" +
  ".vwf-land{transform:translate3d(calc(var(--vx,0)*-11px),calc(var(--vy,0)*-6px),0)}" +
  ".vwf-hikerpar{transform:translate3d(calc(var(--vx,0)*-19px),calc(var(--vy,0)*-9px),0)}" +
  ".vwf-grass{transform:translate3d(calc(var(--vx,0)*-30px),calc(var(--vy,0)*-12px),0)}" +
  ".vwf-skyimg{position:absolute;left:-10%;top:-4%;width:120%;height:74%;object-fit:cover;object-position:50% 70%;animation:vwf-drift 46s ease-in-out infinite alternate}" +
  ".vwf-landimg{position:absolute;left:-2%;top:-2%;width:104%;height:104%;object-fit:cover}" +
  ".vwf-mist{position:absolute;left:8%;top:30%;width:70%;height:16%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.55),rgba(255,255,255,0));filter:blur(8px);animation:vwf-mist 28s ease-in-out infinite alternate}" +
  ".vwf-mist.vwf-m2{left:40%;top:38%;width:56%;height:10%;opacity:.7;animation-duration:36s;animation-direction:alternate-reverse}" +
  ".vwf-cut{position:absolute;transform:translate(-50%,-100%)}" +
  ".vwf-cut img{width:100%;height:100%}" +
  ".vwf-hiker{opacity:0;transition:opacity 1s ease .55s}" +
  ".vwf-root[data-in] .vwf-hiker{opacity:1}" +
  ".vwf-hikerin{position:absolute;inset:0;transform:translateY(10%);transition:transform 1.4s cubic-bezier(.22,.7,.2,1) .55s}" +
  ".vwf-root[data-in] .vwf-hikerin{transform:none}" +
  ".vwf-shadow{position:absolute;left:8%;right:-20%;bottom:-3%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgba(28,44,18,.55),rgba(28,44,18,0));transform:translateX(6%)}" +
  ".vwf-tuft img{transform-origin:50% 100%;animation:vwf-sway 5.5s ease-in-out infinite alternate}" +
  "@keyframes vwf-drift{from{transform:translateX(-3%)}to{transform:translateX(3%)}}" +
  "@keyframes vwf-mist{from{transform:translateX(-6%)}to{transform:translateX(8%)}}" +
  "@keyframes vwf-sway{from{transform:rotate(-1.6deg) skewX(-1deg)}to{transform:rotate(1.8deg) skewX(1.2deg)}}" +
  ".vwf-stack{position:absolute;left:50%;top:40%;width:min(calc(100% - 32px),520px);transform:translate(-50%,-50%);display:grid;gap:10px;z-index:2}" +
  ".vwf-card{position:relative;border-radius:22px;background:linear-gradient(rgba(255,255,255,.8),rgba(255,255,255,.6));-webkit-backdrop-filter:blur(16px) saturate(1.25);backdrop-filter:blur(16px) saturate(1.25);border:1px solid rgba(255,255,255,.75);box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 18px 40px -22px rgba(16,30,12,.45);opacity:0;transform:translateY(16px);transition:opacity .8s cubic-bezier(.22,.7,.2,1),transform 1s cubic-bezier(.22,.7,.2,1)}" +
  ".vwf-root[data-in] .vwf-card{opacity:1;transform:none}" +
  ".vwf-root[data-in] .vwf-card.vwf-c1{transition-delay:.3s}" +
  ".vwf-root[data-in] .vwf-card.vwf-c2{transition-delay:.62s}" +
  ".vwf-c1{padding:22px 20px 20px;display:grid;justify-items:center;text-align:center}" +
  ".vwf-mark{width:40px;height:40px;color:var(--vwf-ink)}" +
  ".vwf-mark svg{width:100%;height:100%;display:block}" +
  ".vwf-h{margin:12px 0 0;font-size:21px;line-height:1.2;font-weight:600;letter-spacing:-.015em;color:var(--vwf-text)}" +
  ".vwf-h em{font-family:ui-serif,Georgia,'Times New Roman',serif;font-style:italic;font-weight:500;letter-spacing:0}" +
  ".vwf-top{display:contents}" +
  ".vwf-swap{display:grid;margin-top:8px;min-height:20px}" +
  ".vwf-swap>p{grid-area:1/1;margin:0;font-size:14px;line-height:1.45;color:var(--vwf-muted);transition:opacity .3s ease .24s,transform .5s cubic-bezier(.22,.7,.2,1) .24s}" +
  ".vwf-swap>p[data-off]{opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .18s ease,transform .3s ease}" +
  ".vwf-hswap{display:grid}" +
  ".vwf-hswap>span{grid-area:1/1;transition:opacity .3s ease .24s,transform .5s cubic-bezier(.22,.7,.2,1) .24s}" +
  ".vwf-hswap>span[data-off]{opacity:0;transform:translateY(-6px);transition:opacity .18s ease,transform .3s ease}" +
  ".vwf-hswap>span.vwf-hdone[data-off]{transform:translateY(6px)}" +
  ".vwf-swap>p.vwf-donep[data-off],.vwf-swap>p.vwf-errp[data-off]{transform:translateY(6px)}" +
  ".vwf-swap>p.vwf-errp{color:var(--vwf-err)}" +
  ".vwf-form{width:100%;margin-top:16px}" +
  ".vwf-join{position:relative;height:44px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(15,20,16,.14) inset;transition:box-shadow .3s ease}" +
  ".vwf-join[data-err]{box-shadow:0 0 0 1.5px var(--vwf-err) inset}" +
  ".vwf-join:focus-within{box-shadow:0 0 0 1.5px var(--vwf-ink) inset,0 0 0 4px rgba(15,20,16,.12)}" +
  ".vwf-join[data-err]:focus-within{box-shadow:0 0 0 1.5px var(--vwf-err) inset,0 0 0 4px rgba(179,38,30,.14)}" +
  ".vwf-input{position:absolute;left:0;top:0;bottom:0;width:calc(100% - 104px);padding:0 10px 0 20px;border:0;outline:0;background:transparent;font:inherit;font-size:14px;color:var(--vwf-text);border-radius:999px;opacity:0;transform:translateX(-8px);transition:opacity .3s ease,transform .5s cubic-bezier(.22,.7,.2,1)}" +
  ".vwf-input::placeholder{color:#8a918b}" +
  ".vwf-join[data-phase=open] .vwf-input,.vwf-join[data-phase=sending] .vwf-input{opacity:1;transform:none;transition-delay:.22s}" +
  ".vwf-ink{position:absolute;top:0;right:0;bottom:0;width:100%;border:0;border-radius:999px;background:var(--vwf-ink);color:#fff;font:inherit;font-size:14px;font-weight:500;cursor:pointer;display:grid;place-items:center;padding:0;transition:width .62s cubic-bezier(.65,0,.25,1),top .62s cubic-bezier(.65,0,.25,1),right .62s cubic-bezier(.65,0,.25,1),bottom .62s cubic-bezier(.65,0,.25,1),background .3s ease}" +
  ".vwf-ink:hover{background:#26302a}" +
  ".vwf-ink:focus-visible{outline:2px solid var(--vwf-ink);outline-offset:3px}" +
  ".vwf-join[data-phase=open] .vwf-ink,.vwf-join[data-phase=sending] .vwf-ink{top:4px;right:4px;bottom:4px;width:96px}" +
  ".vwf-join[data-phase=done] .vwf-ink{cursor:default;background:var(--vwf-ink)}" +
  ".vwf-lab{grid-area:1/1;display:inline-flex;align-items:center;gap:8px;white-space:nowrap;transition:opacity .22s ease,transform .4s cubic-bezier(.22,.7,.2,1)}" +
  ".vwf-lab[data-off]{opacity:0;transform:translateY(5px);transition-delay:0s}" +
  ".vwf-lab:not([data-off]){transition-delay:.36s}" +
  ".vwf-lab svg{width:16px;height:16px;flex:none}" +
  ".vwf-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:vwf-spin .8s linear infinite}" +
  ".vwf-tick path{stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .5s ease .5s}" +
  ".vwf-join[data-phase=done] .vwf-tick path{stroke-dashoffset:0}" +
  "@keyframes vwf-spin{to{transform:rotate(1turn)}}" +
  ".vwf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  ".vwf-c2{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px}" +
  ".vwf-ct{min-width:0}" +
  ".vwf-ct b{display:block;font-size:14.5px;font-weight:600;color:var(--vwf-text);line-height:1.35}" +
  ".vwf-ct span{display:block;font-size:13.5px;color:var(--vwf-muted);line-height:1.4;margin-top:2px}" +
  ".vwf-links{display:flex;gap:8px;flex:none}" +
  ".vwf-link{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 16px;border-radius:999px;background:#fff;color:var(--vwf-text);font-size:13.5px;font-weight:500;text-decoration:none;white-space:nowrap;box-shadow:0 1px 2px rgba(16,30,12,.12),0 0 0 1px rgba(15,20,16,.06);transition:transform .35s cubic-bezier(.22,.7,.2,1),box-shadow .35s ease}" +
  ".vwf-link:hover{transform:translateY(-1px);box-shadow:0 6px 14px -6px rgba(16,30,12,.35),0 0 0 1px rgba(15,20,16,.08)}" +
  ".vwf-link:focus-visible{outline:2px solid var(--vwf-ink);outline-offset:2px}" +
  ".vwf-icons{display:flex;gap:8px;flex:none;align-items:center}" +
  ".vwf-icon{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:999px;background:#fff;color:var(--vwf-text);text-decoration:none;box-shadow:0 1px 2px rgba(16,30,12,.12),0 0 0 1px rgba(15,20,16,.06);transition:transform .35s cubic-bezier(.22,.7,.2,1),box-shadow .35s ease,color .25s ease;flex:none}" +
  ".vwf-icon:hover{transform:translateY(-1px);box-shadow:0 6px 14px -6px rgba(16,30,12,.35),0 0 0 1px rgba(15,20,16,.08);color:var(--vwf-ink)}" +
  ".vwf-icon:focus-visible{outline:2px solid var(--vwf-ink);outline-offset:2px}" +
  ".vwf-icon svg{width:18px;height:18px;display:block}" +
  ".vwf-ct{min-width:0;flex:1 1 auto}" +
  "@container (max-height:560px){.vwf-scene{--vwf-top:10;--vwf-feet:.9}.vwf-stack{top:52px;transform:translateX(-50%)}.vwf-c1{padding:16px 18px 16px}.vwf-top{display:flex;align-items:center;justify-content:center;gap:10px}.vwf-mark{width:28px;height:28px}.vwf-h{margin:0;font-size:19px}.vwf-swap{margin-top:5px}.vwf-swap>p{font-size:13.5px}.vwf-form{margin-top:12px}.vwf-join{height:42px}.vwf-c2{padding:12px 18px}.vwf-stack{gap:8px}}" +
  "@container (max-width:640px){.vwf-c2{flex-direction:column;align-items:stretch;gap:12px;padding:16px}.vwf-links>a{flex:1}.vwf-icons{justify-content:flex-start}.vwf-h{font-size:19px}}" +
  "@container (max-height:560px) and (max-width:640px){.vwf-scene{--vwf-hs:.8}.vwf-stack{top:14px}.vwf-c2{padding:12px 14px;gap:9px}.vwf-link{height:34px}.vwf-icon{width:34px;height:34px}.vwf-icon svg{width:16px;height:16px}}" +
  "@media (prefers-reduced-motion:reduce){.vwf-skyimg,.vwf-mist,.vwf-tuft img,.vwf-spin{animation:none}.vwf-build,.vwf-card,.vwf-hikerin,.vwf-hiker{transform:none;filter:none;transition:opacity .4s ease}.vwf-ink,.vwf-input,.vwf-lab,.vwf-swap>p,.vwf-hswap>span{transition:opacity .2s ease}}"

export function maskFor(aspect: number): string {
  const H = 600
  const W = Math.round(Math.min(2400, Math.max(300, H * aspect)) / 50) * 50
  const sx = Math.max(52, W * 0.075)
  const push = Math.round(Math.min(140, W * 0.2))
  const blur = Math.round(Math.min(19, W * 0.045))
  const rx = Math.min(200, Math.min(W, H) * 0.3)
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + " " + H + "' preserveAspectRatio='none'>" +
    "<filter id='f' x='-30%' y='-30%' width='160%' height='160%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.013' numOctaves='4' seed='11'/>" +
    "<feDisplacementMap in='SourceGraphic' scale='" + push + "' xChannelSelector='R' yChannelSelector='G'/>" +
    "<feGaussianBlur stdDeviation='" + blur + "'/></filter>" +
    "<rect x='" + sx + "' y='" + H * 0.175 + "' width='" + (W - 2 * sx) + "' height='" + H * 0.735 + "' rx='" + rx + "' fill='#fff' filter='url(#f)'/></svg>"
  return "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")"
}

function DefaultMark({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 40 40" role="img" aria-label={label}>
      <circle cx="20" cy="20" r="19" fill="currentColor" />
      <path d="M7.5 27.5 15 17l4 5 5.5-8 8 13.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="27.5" cy="11.5" r="2.4" fill="#fff" />
      <path d="M20 33c1.2-2 .2-3.4 1.6-5.2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ContactIcon({ icon }: { icon: ValeContactIcon }) {
  if (icon === "instagram") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (icon === "mail") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    )
  }
  if (icon === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.638-2.05-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.148-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.009-.375-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.002 5.45-4.433 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.55 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
    </svg>
  )
}

export default function ValeWaitlistFooter({
  height = "100svh",
  brand = "Aksara Kasih",
  mark,
  headline = "Jangan lewatkan cerita berikutnya",
  subline = "Dapatkan kabar novel dan tulisan terbaru langsung di email kamu.",
  cta = "Berlangganan",
  placeholder = "Email kamu",
  submitLabel = "Gabung",
  doneHeadline = "Kamu sudah terdaftar",
  doneSubline,
  doneLabel = "Terkirim",
  contactTitle = "Tetap terhubung",
  contactLine = "Ikuti kabar dan karya terbaru Aksara Kasih.",
  links,
  contacts,
  onJoin,
  art,
  className,
}: ValeWaitlistFooterProps) {
  const A = { ...ART, ...art }
  const url = (p: string) => (/^(https?:|data:|\/)/.test(p) ? p : SITE + p)
  const lk: [ValeLink, ValeLink] = links ?? [
    { label: "Instagram", href: "https://instagram.com/hanifudinfuadii" },
    { label: "Email penulis", href: "mailto:framedbyheart@outlook.com" },
  ]
  const ct: ValeContact[] = contacts ?? [
    { label: "Instagram", href: "https://instagram.com/hanifudinfuadii", icon: "instagram" },
    { label: "Email", href: "mailto:framedbyheart@outlook.com", icon: "mail" },
    { label: "WhatsApp", href: "https://wa.me/6285119723762", icon: "whatsapp" },
    { label: "Strava", href: "https://strava.app.link/Y2CenX6uR8b", icon: "strava" },
  ]
  const rootRef = React.useRef<HTMLElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const inkRef = React.useRef<HTMLButtonElement>(null)
  const [inView, setInView] = React.useState(false)
  const [phase, setPhase] = React.useState<JoinPhase>("idle")
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState("")
  const [joined, setJoined] = React.useState("")
  const lastErr = React.useRef("")
  if (error) lastErr.current = error
  const [aspect, setAspect] = React.useState(2)
  const sceneRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") return setInView(true)
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        setInView(true)
        io.disconnect()
      }
    }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let w = 1
    let h = 1
    let top = 0
    let left = 0
    const tick = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      el.style.setProperty("--vx", x.toFixed(4))
      el.style.setProperty("--vy", y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const ro = new ResizeObserver((es) => {
      const r = es[0]?.contentRect
      if (r) { w = r.width || 1; h = r.height || 1 }
    })
    ro.observe(el)
    const so = new ResizeObserver((es) => {
      const r = es[0]?.contentRect
      if (r && r.height > 0) setAspect(Math.round((r.width / r.height) * 8) / 8)
    })
    if (sceneRef.current) so.observe(sceneRef.current)
    const move = (e: PointerEvent) => {
      if (mq.matches || e.pointerType === "touch") return
      const r = (e.currentTarget as HTMLElement).getClientRects()[0]
      if (r) { left = r.left; top = r.top; w = r.width || w; h = r.height || h }
      tx = Math.max(-1, Math.min(1, ((e.clientX - left) / w) * 2 - 1))
      ty = Math.max(-1, Math.min(1, ((e.clientY - top) / h) * 2 - 1))
      kick()
    }
    const leave = () => { tx = 0; ty = 0; kick() }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
      ro.disconnect()
      so.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const open = phase === "open" || phase === "sending"
  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const step = submitStep(phase, value)
    setError(step.error)
    setPhase(step.phase)
    if (step.phase === "open" && phase === "idle") {
      window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 260)
      return
    }
    if (step.error) { inputRef.current?.focus({ preventScroll: true }); return }
    if (!step.send) return
    const email = value.trim()
    try {
      if (onJoin) await onJoin(email)
      else {
        const response = await fetch("/api/newsletter/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        })
        const result = await response.json() as { error?: string }
        if (!response.ok) throw new Error(result.error || "Belum bisa mendaftar. Coba lagi.")
      }
      setJoined(email)
      setPhase("done")
      window.setTimeout(() => inkRef.current?.focus({ preventScroll: true }), 50)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Belum bisa mendaftar. Coba lagi.")
      setPhase("open")
      inputRef.current?.focus({ preventScroll: true })
    }
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && phase === "open") {
      setPhase("idle")
      setError("")
      inkRef.current?.focus({ preventScroll: true })
    }
  }
  const done = phase === "done"
  const mask = React.useMemo(() => maskFor(aspect), [aspect])
  const doneS = doneSubline ?? "Kabar berikutnya akan dikirim ke " + maskEmail(joined || "kamu@email.com") + "."
  const cut = (c: { w: number; h: number; x: number; y: number; hh: number }, scale?: boolean) => ({
    left: c.x * 100 + "%",
    top: c.y * 100 + "%",
    height: scale ? "calc(" + c.hh * 100 + "% * var(--vwf-hs))" : c.hh * 100 + "%",
    aspectRatio: c.w + " / " + c.h,
  })

  return (
    <section
      ref={rootRef}
      className={"vwf-root" + (className ? " " + className : "")}
      data-in={inView ? "" : undefined}
      aria-label={brand + " newsletter and contact"}
      style={{
        height,
        width: "100%",
        "--vwf-ink": INK,
        "--vwf-text": CARD_TEXT,
        "--vwf-muted": CARD_MUTED,
        "--vwf-err": ERR,
      } as React.CSSProperties}
    >
      <style>{CSS}</style>
      <div ref={sceneRef} className="vwf-scene" aria-hidden="true" style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <div className="vwf-build">
          <div className="vwf-canvas">
            <div className="vwf-par vwf-sky"><img className="vwf-skyimg" src={url(A.sky)} alt="" width={1536} height={1024} decoding="async" /></div>
            <div className="vwf-par vwf-land">
              <img className="vwf-landimg" src={url(A.land)} alt="" width={1536} height={1024} decoding="async" />
              <span className="vwf-mist" /><span className="vwf-mist vwf-m2" />
            </div>
            <div className="vwf-par vwf-hikerpar">
              <div className="vwf-cut vwf-hiker" style={cut(A.hiker, true)}>
                <div className="vwf-hikerin"><span className="vwf-shadow" /><img src={url(A.hiker.src)} alt="" width={A.hiker.w} height={A.hiker.h} decoding="async" style={{ position: "relative" }} /></div>
              </div>
            </div>
            <div className="vwf-par vwf-grass">
              {A.tufts.map((t, i) => (
                <div key={i} className="vwf-cut vwf-tuft" style={cut(t)}>
                  <img src={url(t.src)} alt="" width={t.w} height={t.h} decoding="async" style={{ animationDelay: -t.d + "s" }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="vwf-stack">
        <div className="vwf-card vwf-c1">
          <div className="vwf-top">
            <div className="vwf-mark">{mark ?? <DefaultMark label={brand} />}</div>
            <h2 className="vwf-h">
              <span className="vwf-hswap">
                <span data-off={done ? "" : undefined} aria-hidden={done || undefined}>{headline}</span>
                <span className="vwf-hdone" data-off={done ? undefined : ""} aria-hidden={!done || undefined}>{doneHeadline}</span>
              </span>
            </h2>
          </div>
          <div className="vwf-swap" aria-live="polite">
            <p className="vwf-sub" data-off={done || error ? "" : undefined}>{subline}</p>
            <p className="vwf-donep" data-off={done ? undefined : ""}>{doneS}</p>
            <p id={id + "-err"} className="vwf-errp" role={error ? "alert" : undefined} data-off={error ? undefined : ""}>{lastErr.current || error}</p>
          </div>
          <form className="vwf-form" noValidate onSubmit={submit} onKeyDown={onKey}>
            <div className="vwf-join" data-phase={phase} data-err={error ? "" : undefined}>
              <label className="vwf-sr" htmlFor={id}>Alamat email</label>
              <input
                ref={inputRef} id={id} className="vwf-input" type="email" inputMode="email" autoComplete="email"
                placeholder={placeholder} value={value} tabIndex={open ? 0 : -1} aria-hidden={open ? undefined : true}
                readOnly={phase === "sending"} aria-invalid={error ? true : undefined}
                aria-describedby={error ? id + "-err" : undefined}
                onChange={(e) => { setValue(e.target.value); if (error && isEmail(e.target.value)) setError("") }}
              />
              <button
                ref={inkRef} className="vwf-ink" type="submit" aria-disabled={phase === "sending" || done ? true : undefined}
                aria-label={done ? doneLabel : open ? submitLabel : cta}
                onClick={(e) => { if (phase === "sending" || done) e.preventDefault() }}
              >
                <span className="vwf-lab" data-off={phase === "idle" ? undefined : ""}>{cta}</span>
                <span className="vwf-lab" data-off={phase === "open" ? undefined : ""}>{submitLabel}<Arrow /></span>
                <span className="vwf-lab" data-off={phase === "sending" ? undefined : ""}><span className="vwf-spin" /></span>
                <span className="vwf-lab" data-off={done ? undefined : ""}><svg className="vwf-tick" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>{doneLabel}</span>
              </button>
            </div>
          </form>
        </div>
        <div className="vwf-card vwf-c2">
          <div className="vwf-ct"><b>{contactTitle}</b><span>{contactLine}</span></div>
          <div className="vwf-icons" aria-label="Kontak">
            {ct.map((c, i) => (
              <a
                key={`${i}-${c.icon}-${c.href}`}
                className="vwf-icon"
                href={c.href}
                aria-label={c.label}
                title={c.label}
                {...(/^https?:/.test(c.href) ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <ContactIcon icon={c.icon} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section >
  )
}
