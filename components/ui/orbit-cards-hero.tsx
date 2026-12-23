"use client";

import { useLayoutEffect, useRef } from "react";
// eslint-disable-next-line

/*
 * Orbit-cards hero, adapted for this repo.
 * The fixed 1440x981 stage is scaled to the section width via --oh-s.
 * The centre artwork is the local /profile.jpg (novel cover) instead of the
 * remote demo head image; fonts use system serif/sans stacks so the
 * component makes no outside requests.
 */

const CSS = `
:where(.oh *){box-sizing:border-box;margin:0;padding:0}
.oh{position:relative;width:100%;height:calc(981px * var(--oh-s,1));overflow:hidden;background:radial-gradient(125% 125% at 50% -50%, #c7d2fe 40%, transparent 100%)}
@media (prefers-color-scheme: dark){.oh{background:radial-gradient(125% 125% at 50% -50%, #6366f136 40%, transparent 100%)}}
.oh .oh-stage{position:absolute;left:0;top:0;width:1440px;height:981px;transform:scale(var(--oh-s,1));transform-origin:0 0;font-family:ui-serif,Georgia,serif;color:#111;-webkit-font-smoothing:antialiased;line-height:normal}
.oh a{color:inherit;text-decoration:none}
.oh .abs{position:absolute}
.oh .ui{font-family:ui-sans-serif,system-ui,sans-serif}
`;

const CSS2 = `
/* nav */
.oh .logo{left:84px;top:30px;font-size:22px;font-weight:600;letter-spacing:-.035em;line-height:28px}
.oh .logo sup{font-size:10px;font-weight:500;vertical-align:top;position:relative;top:-1px;margin-left:1px}
.oh .menu{left:520px;top:26px;width:397px;height:38px;border-radius:19px;background:#fbfaf7;box-shadow:inset 0 0 0 1px #ebe9e4,0 1px 2px rgba(0,0,0,.03);display:flex;align-items:center;padding:0 4px}
.oh .menu a{height:30px;border-radius:15px;display:grid;place-items:center;font-size:13.4px;font-weight:500;color:#1b1b1b;transition:background .25s}
.oh .menu a:hover{background:#f1efea}
.oh .menu a:nth-child(1){width:82px}.oh .menu a:nth-child(2){width:107px}.oh .menu a:nth-child(3){width:120px}.oh .menu a:nth-child(4){width:67px}
.oh .menu a.on{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.06),0 4px 10px -4px rgba(0,0,0,.08)}
.oh .app{left:1224px;top:26px;width:133px;height:38px;border-radius:19px;background:#151515;color:#fff;display:flex;align-items:center;justify-content:center;gap:7px;font-size:13.5px;font-weight:500}

/* headline */
.oh .h1{left:0;right:0;top:26px;text-align:center;color:#121212}
.oh .h1 .l1{display:block;font-weight:500;font-size:101.8px;line-height:88px;letter-spacing:-.077em}
.oh .h1 .l2{display:block;font-style:italic;font-weight:400;font-size:98.4px;line-height:88px;letter-spacing:-.072em}
.oh .sub{left:0;right:0;top:300px;text-align:center;font-size:16.5px;line-height:21.5px;color:#8b8a87;letter-spacing:-.01em;font-family:ui-sans-serif,system-ui,sans-serif}
.oh .btn{top:362px;height:48px;border-radius:24px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15.5px;font-weight:500;letter-spacing:-.015em;cursor:pointer;font-family:ui-sans-serif,system-ui,sans-serif;white-space:nowrap}
.oh .btn svg{width:12px;height:12px;flex:none}
.oh .app svg{width:12px;height:12px;flex:none}
.oh .go{left:541px;width:180px;background:#141414;color:#fff;box-shadow:0 10px 24px -12px rgba(0,0,0,.5)}
.oh .watch{left:736px;width:160px;background:#fdfcfa;box-shadow:inset 0 0 0 1px #ecebe7,0 6px 18px -12px rgba(0,0,0,.18)}
.oh .watch i{width:21px;height:21px;border-radius:50%;background:#141414;display:grid;place-items:center}

/* centre cover + orbit ring */
.oh .scene{left:0;top:0;width:1440px;height:981px;perspective:1980px;perspective-origin:720px 700px;pointer-events:none}
.oh .world{position:absolute;inset:0;transform-style:preserve-3d}
.oh .cover{position:absolute;left:470px;top:330px;width:500px;height:630px;object-fit:cover;object-position:50% 20%;border-radius:16px;box-shadow:0 40px 90px -35px rgba(30,25,15,.5),0 0 0 1px rgba(0,0,0,.06);animation:oh-head 1.4s cubic-bezier(.2,.8,.2,1) .45s both,oh-tilt 9s ease-in-out 2s infinite;transform-style:preserve-3d;will-change:transform}
@keyframes oh-tilt{0%,100%{transform:rotateY(-4deg) rotateX(2deg) translateZ(0)}25%{transform:rotateY(5deg) rotateX(-3deg) translateZ(26px)}50%{transform:rotateY(-2deg) rotateX(3deg) translateZ(10px)}75%{transform:rotateY(4deg) rotateX(-2deg) translateZ(30px)}}
.oh .coverwrap{position:absolute;inset:0;transform-style:preserve-3d}
.oh .ringwrap{position:absolute;left:720px;top:645px;width:0;height:0;transform-style:preserve-3d}
.oh .orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(10deg)}
.oh .spin{position:absolute;left:0;top:0;transform-style:preserve-3d}
.oh .path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(30,30,30,.18);clip-path:inset(0 0 50% 0)}
.oh .st{position:absolute;overflow:hidden}
/* orbit photos: uniform landscape frames */
.oh .ph{position:absolute;inset:0;border-radius:10px;overflow:hidden;box-shadow:0 18px 40px -18px rgba(30,25,15,.5),0 0 0 1px rgba(255,255,255,.55) inset}
.oh .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}
.oh .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.28),rgba(255,255,255,0) 45%);pointer-events:none}
.oh .bk .st{opacity:0}
.oh .bk{filter:brightness(.85)}
`;

const CSS3 = `
/* corners */
.oh .tl-line{left:84px;top:731px;width:29px;height:2px;background:#d9d7d2;border-radius:1px}
.oh .trusted{left:84px;top:747px;font-size:15.5px;line-height:19.5px;color:#8b8a87;font-family:ui-sans-serif,system-ui,sans-serif}
.oh .avs{left:84px;top:803px;display:flex}
.oh .avs i{width:32px;height:32px;border-radius:50%;background:#e8e6e1 center/cover;box-shadow:0 0 0 2.5px #fbfaf7;margin-right:-8px}
.oh .avs i.plus{display:grid;place-items:center;font-style:normal;font-size:20px;font-weight:300;color:#1d1d1d;background:#fff;box-shadow:0 6px 16px -6px rgba(0,0,0,.22),0 0 0 2.5px #fbfaf7}
.oh .br-star{left:1271px;top:771px;width:22px;height:24px}
.oh .br-line{left:1224px;top:814px;width:28px;height:2px;background:#d9d7d2;border-radius:1px}
.oh .calm{left:1270px;top:810px;font-size:16.2px;line-height:18.5px;color:#8b8a87;font-family:ui-sans-serif,system-ui,sans-serif}

/* motion */
@keyframes oh-rise{from{opacity:0;translate:0 18px;filter:blur(12px)}to{opacity:1;translate:0 0;filter:blur(0)}}
@keyframes oh-drop{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
@keyframes oh-head{from{opacity:0;transform:translateY(60px) scale(.97);filter:blur(12px)}to{opacity:1;transform:none;filter:none}}
@keyframes oh-popL{from{opacity:0;transform:rotate(-16deg) translate(-30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(-6deg);filter:none}}
@keyframes oh-popR{from{opacity:0;transform:rotate(18deg) translate(30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(8deg);filter:none}}
@keyframes oh-floatA{0%,100%{translate:0 0}50%{translate:0 -9px}}
@keyframes oh-floatB{0%,100%{translate:0 0}50%{translate:0 -8px}}
@keyframes oh-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes oh-ringin{from{transform:translateY(60px) scale(.72)}to{transform:none}}
@keyframes oh-twinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.78) rotate(45deg)}}

.oh .in-nav{animation:oh-drop .8s cubic-bezier(.2,.8,.2,1) .1s both}
.oh .h1 .l1{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .25s both}
.oh .h1 .l2{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .42s both}
.oh .sub{animation:oh-rise .9s cubic-bezier(.2,.8,.2,1) .62s both}
.oh .go{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .78s both}
.oh .watch{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .86s both}
.oh .ringwrap{animation:oh-ringin 1.8s cubic-bezier(.2,.8,.2,1) .7s both}
.oh .cardL{animation:oh-popL 1.1s cubic-bezier(.2,1.25,.35,1) 1.05s both}
.oh .cardR{animation:oh-popR 1.1s cubic-bezier(.2,1.25,.35,1) 1.2s both}
.oh .cardL .float{animation:oh-floatA 6s ease-in-out 2.2s infinite}
.oh .cardR .float{animation:oh-floatB 6.8s ease-in-out 2.6s infinite}
.oh .badge{animation:oh-pop .9s cubic-bezier(.2,1.3,.4,1) 1s both}
.oh .badge .star,.oh .br-star{animation:oh-twinkle 4s ease-in-out 2s infinite}
.oh .corner{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) 1.25s both}

.oh-transparent{background:transparent!important}

.oh.still *,.oh.still *::before{animation:none!important}
`;

/* 13 uploaded photos from public/gallery/motion header, all uniform landscape 3:2 */
const PHOTOS = [
  "/gallery/motion header/IMG_0914.jpg",
  "/gallery/motion header/IMG_0917.jpg",
  "/gallery/motion header/IMG_0918.jpg",
  "/gallery/motion header/IMG_0919.jpg",
  "/gallery/motion header/IMG_0920.jpg",
  "/gallery/motion header/IMG_0923.jpg",
  "/gallery/motion header/IMG_0925.jpg",
  "/gallery/motion header/IMG_1007.jpg",
  "/gallery/motion header/IMG_1008.jpg",
  "/gallery/motion header/image.png",
  "/gallery/motion header/image copy.png",
  "/gallery/motion header/image copy 2.png",
  "/gallery/motion header/image copy 3.png",
];
const PHOTO_W = 220, PHOTO_H = 147; // uniform landscape 3:2

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export interface OrbitHeroProps {
  brand?: string;
  titleLine1?: string;
  titleLine2?: string;
  subtitle?: string;
  primaryCta?: string;
  secondaryCta?: string;
  image?: string;
  imageAlt?: string;
  ringSeconds?: number;
  className?: string;
  /** Mode minimal: hanya foto pusat dan ring foto melingkar, tanpa teks/tombol/badge. */
  minimal?: boolean;
  /** Hilangkan background radial-gradient .oh agar background section (mis. gambar gunung) terlihat. */
  transparentBg?: boolean;
}

function photoInner(src: string): string {
  return '<div class="ph"><img src="' + src + '" alt="" loading="eager" draggable="false" /></div>';
}

export function OrbitHero({
  brand = "Mindly",
  titleLine1 = "A clearer mind",
  titleLine2 = "for a brighter you.",
  subtitle = "Ruang kecil untuk novel, catatan harian, dan percakapan yang belum selesai.",
  primaryCta = "Jelajahi novel",
  secondaryCta = "Tonton video",
  image = "/profile.jpg",
  imageAlt = "Cover",
  ringSeconds = 46,
  className,
  minimal = false,
  transparentBg = false,
}: OrbitHeroProps) {
  const root = useRef<HTMLElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  // Scale the 1440px stage to the section's width.
  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--oh-s", String(e.contentRect.width / 1440)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A ring of 13 photos around the centre profile image. Each photo is a uniform
  // landscape card placed on a cylinder of radius R, evenly spaced for a full
  // 360° rotation. Photos in front face the viewer, behind pass over/around.
  useLayoutEffect(() => {
    const spin = spinRef.current!;
    if (/[?&]still/.test(location.search)) root.current!.classList.add("still");
    const R = 610, SPEED = 360 / ringSeconds;
    spin.innerHTML = "";
    const wrap = spin.parentNode!;
    wrap.querySelector(".path")?.remove();
    const path = document.createElement("div");
    path.className = "path";
    path.style.cssText =
      "width:" + 2 * (R + 3) + "px;height:" + 2 * (R + 3) + "px;left:" + -(R + 3) + "px;top:" + -(R + 3) + "px;transform:translateY(-52px) rotateX(90deg)";
    wrap.insertBefore(path, spin);
    const N = PHOTOS.length;
    const STEP = 360 / N;
    const photos = PHOTOS.map((src, i) => {
      const phi = -180 + i * STEP; // start behind, so rotation crosses the profile continuously
      // Spread each photo on its own ring: radius and vertical offset vary per
      // photo, so they orbit separately instead of one crowded circle.
      const spread = (i % 2 === 0 ? 1 : -1) * (14 + 26 * ((i * 7) % 5)); // -14..-118 / 14..118 px vertical offset
      const r = R + ((i % 3) - 1) * 50; // 560 / 610 / 660 px radius variation
      const el = document.createElement("div");
      el.className = "st";
      el.style.cssText =
        "width:" + PHOTO_W + "px;height:" + PHOTO_H + "px;left:" + -PHOTO_W / 2 + "px;top:" + (-PHOTO_H / 2 + spread) + "px;transform:rotateY(" + phi.toFixed(3) + "deg) translateZ(" + r + "px)";
      el.innerHTML = photoInner(src);
      spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });
    const place = (a: number) => {
      spin.style.transform = "rotateY(" + a.toFixed(2) + "deg)";
      photos.forEach((p) => {
        const b = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.02;
        if (b !== p.back) { p.back = b; p.el.classList.toggle("bk", b); }
      });
    };
    place(0);
    if (root.current!.classList.contains("still")) return () => path.remove();
    let raf = 0;
    const t0 = performance.now();
    const f = (now: number) => { place(((now - t0) / 1000) * SPEED); raf = requestAnimationFrame(f); };
    f(t0);
    return () => { cancelAnimationFrame(raf); path.remove(); };
  }, [ringSeconds]);

  return (
    <section ref={root} className={"oh" + (transparentBg ? " oh-transparent" : "") + (className ? " " + className : "")}>
      <style>{CSS + CSS2 + CSS3 + CSS4}</style>
      <div className="oh-stage">
        {!minimal && (
          <>
            <a className="abs logo in-nav">{brand}<sup>°</sup></a>
            <a href="/novel" className="abs app in-nav ui">Mulai baca <Arrow d="M3 9L9 3M4 3h5v5" /></a>

            <h1 className="abs h1"><span className="l1">{titleLine1}</span><span className="l2">{titleLine2}</span></h1>
            <p className="abs sub">{subtitle}</p>
            <a href="/novel" className="abs btn go ui">{primaryCta} <Arrow d="M1.5 6h9M7 2.5L10.5 6 7 9.5" /></a>
            <a href="/tulisan" className="abs btn watch ui"><i><svg viewBox="0 0 8 8"><path d="M1 .6v6.8L7 4z" fill="#fff" /></svg></i>{secondaryCta}</a>
          </>
        )}

        <div className="abs scene"><div className="world">
          <div className="coverwrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cover" src={image} alt={imageAlt} />
          </div>
          <div className="ringwrap"><div className="orb"><div className="spin" ref={spinRef} /></div></div>
        </div></div>



        {!minimal && (
          <div className="abs badge">
            <svg className="orb" viewBox="0 0 90 90" style={{ width: 90, height: 90, animation: "oh-spin 22s linear infinite" }}><defs><path id="oh-circ" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" /></defs>
              <text style={{ fontSize: 8.6, fontWeight: 600, letterSpacing: "0.2em", fill: "#232323", fontFamily: "ui-sans-serif,system-ui,sans-serif" }}><textPath href="#oh-circ" startOffset="0" textLength="222">NOVEL · TULISAN · HARIAN • SELESAI —</textPath></text></svg>
            <svg className="star" viewBox="-15 -15 30 30" style={{ position: "absolute", left: 30.5, top: 30.5, width: 29, height: 29 }}><path d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z" fill="#141414" /></svg>
          </div>
        )}


      </div>
    </section>
  );
}

export default OrbitHero;

const CSS4 = `
@keyframes oh-spin{to{transform:rotate(360deg)}}
.oh .badge{left:1265px;top:165px;width:90px;height:90px}
.oh .cardL,.oh .cardR{position:absolute;border-radius:24px;background:#fdfdfc;box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 0 0 1px rgba(0,0,0,.035),0 22px 40px -22px rgba(40,35,25,.28);font-family:ui-sans-serif,system-ui,sans-serif}
.oh .cardL{left:110px;top:264px;width:201px;height:197px;transform:rotate(-6deg)}
.oh .cardR{left:1137px;top:366px;width:187px;height:185px;transform:rotate(8deg);border-radius:22px}
.oh .card h4{position:absolute;font-size:17px;line-height:20px;font-weight:500;letter-spacing:-.02em;color:#151515}
.oh .card p{position:absolute;font-size:13.5px;line-height:17px;color:#8c8b88}
.oh .cardL h4{left:31px;top:83px;font-size:17.5px;line-height:20.5px}.oh .cardL p{left:31px;top:128px}
.oh .cardR h4{left:27px;top:81px;font-size:17.5px;line-height:20.5px}.oh .cardR p{left:25px;top:129px}
.oh .wave{position:absolute;left:30px;top:31px;width:33px;height:33px;border-radius:50%;background:#f0efec;display:flex;align-items:center;justify-content:center;gap:2.4px}
.oh .wave b{width:2px;border-radius:2px;background:#151515;animation:oh-eq 1.2s ease-in-out infinite}
@keyframes oh-eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
.oh .wave b:nth-child(1){height:5px;animation-delay:-.2s}.oh .wave b:nth-child(2){height:11px;animation-delay:-.5s}.oh .wave b:nth-child(3){height:16px;animation-delay:-.1s}.oh .wave b:nth-child(4){height:11px;animation-delay:-.7s}.oh .wave b:nth-child(5){height:5px;animation-delay:-.35s}
.oh .stack{position:absolute;left:30px;top:26px;display:flex}
.oh .stack i{width:30px;height:30px;border-radius:50%;background:#e4e2dd center/cover;box-shadow:0 0 0 2px #fdfdfc;margin-right:-8px}
.oh .stack i.plus{background:#fff;display:grid;place-items:center;font-style:normal;font-size:17px;font-weight:300;color:#222;box-shadow:0 4px 12px -4px rgba(0,0,0,.18),0 0 0 2px #fdfdfc}
.oh .float{position:absolute;inset:0;border-radius:inherit}
`;
