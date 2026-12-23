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
            <p>
              Halo semuanya, kenalin namaku “Hanif” — gausah tanya nama panjangku, soalnya
              terlalu bagus untuk disematkan di profile ini. Bahkan aku punya nama panggung
              yang tidak kalah uniknya, yaitu “Alex”, yang juga aku pakai jadi tokoh/pemeran
              utama di debut novel pertamaku.
            </p>

            <p>
              Sebuah novel yang terinspirasi dari sosok yang sangat aku kagumi setahun
              belakangan ini, sampai-sampai aku mengibaratkannya sebagai setangkai “<span className="font-semibold text-pink-200">Tulip
              merah</span>” yang hanya tumbuh di musim tertentu. Dengan keanggunannya, ia juga
              memiliki kekuatan yang tidak kalah hebat, karena mampu bertahan di tengah
              dinginnya musim namun tetap terlihat elok dan anggun. Menurutku, seni dan
              keunikannya justru terletak pada keteguhan yang anggun lagi meneduhkan.
            </p>

            <p>
              Selain novel itu, aku juga berinisiatif membangun dan mengisi laman ini
              sedikit demi sedikit sebagai perjalanan dan record hidupku yang akan aku isi
              dengan “<span className="font-semibold text-pink-200">BELAJAR</span>”: belajar menjaga rutinitas berlari dan berolahraga, belajar
              fotografi, dan belajar menjadi seorang penulis. Aku sadar bahwa aku masih
              banyak kurangnya, tapi darinya aku belajar bahwa “pelajaran terbaik” justru
              bisa kita dapat ketika kita senantiasa merasa kurang dan selalu mau untuk
              belajar dan berlatih.
            </p>

            <p>
              Aku ingin mengisi sepanjang hidupku yang sementara ini dengan terus menjaga
              konsistensi <span className="font-semibold text-pink-200">“Belajar”</span> — dan aku yakin bahwa kita semua juga memiliki tujuan
              dan target kita masing-masing, dengan cara paling indah menurut versi kita
              masing-masing. Aku memilih tiga jalan ini, dengan satu inspirasi besar yang
              menjadi alasan dan penyemangatku, meski aku belum benar-benar yakin dengan
              pondasiku saat ini. Tapi aku ingin membuktikan ke diriku sendiri dan dirinya
              bahwa aku mampu, meski letih, lelah, dan tertatih. Di sana aku akan terus
              berjalan, melangkahkan sepasang sepatuku ini kemana saja Tuhan ingin membawaku
              dan mempertemukanku dengan siapapun ciptaan-Nya yang Ia kehendaki.
            </p>

            <p>
              Untuk saat ini tidak ada yang benar-benar kuharapkan, kecuali memublikasikan
              sebuah nama yang ada pada novel yang kubuat berjudul <span className="font-semibold text-pink-200">“Daftar Ibu yang Hebat”</span> —
              salah seorang tokoh yang begitu berarti dalam hidupku kini, nanti, dan
              seterusnya.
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