"use client";

export default function AuthorBio() {
  return (
    <section className="relative w-full overflow-hidden bg-[#0b0b10] py-20 sm:py-28">
      <style>{`
        @keyframes bio-glow {
          0%, 100% { transform: translate3d(-10%, 0, 0) scale(1); opacity: .55; }
          50% { transform: translate3d(12%, 8%, 0) scale(1.15); opacity: .85; }
        }
        .bio-aurora { animation: bio-glow 14s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .bio-aurora { animation: none; } }
        .bio-card {
          background: linear-gradient(160deg, rgba(255,255,255,.09), rgba(255,255,255,.03));
          border: 1px solid rgba(255,255,255,.12);
          backdrop-filter: blur(20px) saturate(160%);
          -webkit-backdrop-filter: blur(20px) saturate(160%);
        }
        .bio-fade {
          background-image: linear-gradient(180deg, #0b0b10 0%, #0b0b10 28%, transparent 100%);
        }
      `}</style>

      <div className="bio-aurora pointer-events-none absolute -left-40 top-[-15%] h-[55rem] w-[55rem] rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="bio-aurora pointer-events-none absolute -right-32 bottom-[-20%] h-[45rem] w-[45rem] rounded-full bg-fuchsia-500/20 blur-3xl [animation-delay:-7s]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.18),transparent_55%)]" />

      <div className="relative mx-auto w-full max-w-4xl px-6 sm:px-10">
        <div className="bio-card bio-fade rounded-3xl p-8 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-indigo-300/90">
            About the author
          </p>

          <h2 className="mt-4 bg-gradient-to-r from-pink-100 via-fuchsia-200 to-pink-100 bg-clip-text text-3xl font-semibold leading-tight text-transparent sm:text-4xl">
            Hanif
          </h2>
          <p className="mt-1 text-sm font-medium tracking-wide text-pink-200/90">Alex · tokoh utama novel</p>

          <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-white/80">
            <p>Hello, everyone!</p>

            <p>
              <span className="font-bold text-pink-300">I'm not an introverted person</span>, not even remotely. I'm simply someone who appreciates a little indifference toward the rest of the world, because honestly, how could I possibly feel unlucky when life has blessed me with someone as extraordinary as my mother?
            </p>

            <p>
              <span className="font-bold text-pink-300">Her name is Bilqis</span>, and to me, she is nothing less than a queen. A woman with <span className="font-bold text-pink-300">a kind of superpower</span> that no one else could ever replicate: the ability to make everything feel alright, even when the whole world seems to be falling apart.
            </p>

            <p>
              <span className="font-bold text-pink-300">I don't mean to sound ungrateful</span> toward the people around me, but truthfully, I have never felt the need to seek the world's approval or affection when I already have the purest form of love standing right beside me. Why would I spend my entire life searching for something that <span className="font-bold text-pink-300">I have already been given in abundance</span>?
            </p>

            <p>
              Some people spend their lives looking for a hero, a guardian, or someone they can look up to. Meanwhile, I was lucky enough to be born to one. She is my greatest blessing, my safest place, my <span className="font-bold text-pink-300">personal superhero</span>, and the queen of my little universe.
            </p>

            <p>
              <span className="font-bold text-pink-300">I suppose the rest of the world has some pretty big shoes to fill</span>. And if being this lucky is something I should be grateful for every single day, then I will spend my entire life doing exactly that.
            </p>

            <p>
              After all, I may not have everything this world has to offer, but <span className="font-bold text-pink-300">I have Her</span>. And honestly, <span className="font-bold text-pink-300">that feels like having the whole world already</span>.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-medium text-white/60">
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">Penulis</span>
            <span className="rounded-full border border-pink-300/40 bg-pink-500/15 px-3 py-1.5 font-semibold text-pink-200">“Daftar Ibu yang Hebat”</span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">3 jalan: Lari · Fotografi · Menulis</span>
          </div>
        </div>
      </div>
    </section>
  );
}