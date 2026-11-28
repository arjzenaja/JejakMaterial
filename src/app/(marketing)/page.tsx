import Link from "next/link";
import Image from "next/image";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { CenterInspector, CostLens } from "@/components/marketing/MfcaExplorer";
import {
  categories,
  computeCenters,
  juta,
  kg,
  percent,
  rupiah,
  SELLING_PRICE_PER_KG,
  summarize,
} from "@/constants/mfca";

const WASTE = "#B83B3B";

const navLinks = [
  { href: "#konsep", label: "Konsep" },
  { href: "#contoh", label: "Contoh hitungan" },
  { href: "#dampak", label: "Dampak" },
];

const facts = [
  { value: "ISO 14051", label: "Standar MFCA yang menjadi dasar hitungan" },
  { value: "4 kategori", label: "Material, energi, sistem, pengelolaan limbah" },
  { value: "Per proses", label: "Biaya dihitung di tiap Quantity Center" },
];

const steps = [
  {
    title: "Impor data produksi",
    desc: "Unggah catatan penimbangan, konsumsi energi, dan biaya per lini. Kolom dipetakan ke struktur Quantity Center.",
  },
  {
    title: "Tetapkan Quantity Center",
    desc: "Pecah lini menjadi titik proses dengan input dan output terukur. Selisih massa otomatis menjadi produk negatif.",
  },
  {
    title: "Bebankan biaya",
    desc: "Material, energi, sistem, dan pengelolaan limbah dialokasikan per pusat, lalu dibagi ke produk dan produk negatif.",
  },
  {
    title: "Baca prioritas perbaikan",
    desc: "Pusat diurutkan menurut biaya produk negatif, sehingga perbaikan dimulai dari rupiah terbesar.",
  },
];

const prepareList = [
  "Catatan penimbangan input dan output tiap proses",
  "Tagihan atau meter energi per lini",
  "Biaya tenaga kerja dan penyusutan mesin",
  "Biaya angkut dan olah limbah",
];

function SectionHeading({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-3 text-base leading-relaxed text-text-secondary">{children}</p>}
    </div>
  );
}

export default function MarketingPage() {
  const centers = computeCenters();
  const summary = summarize(centers);

  return (
    <main className="relative overflow-x-hidden bg-canvas text-text-primary selection:bg-brand-700 selection:text-white">
      {/* Grid background hanya di hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-screen"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E2E8E3 1px, transparent 1px), linear-gradient(to bottom, #E2E8E3 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to bottom, black 20%, transparent 95%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 20%, transparent 95%)",
          opacity: 0.6,
        }}
      />

      {/* ───── NAVBAR ───── */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-3 lg:px-12">
        <Link href="/" className="flex items-center">
          <div className="relative -my-5 h-24 w-28 sm:h-28 sm:w-36">
            <Image src="/images/logo.png" alt="JejakMaterial Logo" fill className="object-contain object-left" priority />
          </div>
        </Link>

        <nav aria-label="Navigasi halaman" className="hidden items-center gap-7 text-sm text-text-secondary md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-brand-900">
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href="mailto:support@jejakmaterial.io"
          className="inline-flex items-center rounded-input border border-border bg-surface px-4 py-2 text-xs font-medium text-brand-900 shadow-sm transition hover:border-brand-700/40 hover:bg-brand-100"
        >
          Hubungi Tim Kami
        </a>
      </header>

      {/* ───── HERO — full screen ───── */}
      <section className="relative z-10 flex min-h-[calc(100vh-5rem)] items-center">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12 lg:items-center lg:px-12">
          <div className="space-y-8 lg:col-span-5">
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-brand-950 sm:text-5xl">
              Limbah bukan sisa. Itu biaya yang sudah Anda bayar.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-text-secondary sm:text-lg">
              JejakMaterial membagi biaya tiap proses menjadi produk dan produk negatif dengan metode Material Flow Cost
              Accounting. Anda melihat berapa rupiah material, energi, dan tenaga kerja yang berakhir di tempat sampah.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login">
                <button className="group flex w-full items-center justify-center gap-2 rounded-card bg-brand-900 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-950/20 transition hover:bg-brand-950 sm:w-auto">
                  Masuk ke Ruang Kerja
                  <span className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                </button>
              </Link>
              <Link href="/register">
                <button className="w-full rounded-card border border-border bg-surface px-8 py-4 text-sm font-semibold text-brand-900 transition hover:border-brand-700/50 hover:bg-brand-100 sm:w-auto">
                  Daftar Akun Baru
                </button>
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6">
              {facts.map((f) => (
                <div key={f.value}>
                  <dt className="font-mono text-base font-semibold text-brand-950 sm:text-lg">{f.value}</dt>
                  <dd className="mt-1 text-xs leading-snug text-text-secondary">{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="lg:col-span-7">
            <div className="rounded-card border border-border bg-surface p-4 shadow-xl shadow-brand-950/5 sm:p-6">
              <FlowDiagram centers={centers} />
            </div>
            <figcaption className="mt-3 text-sm text-text-secondary">
              Satu batch lini film kemasan: {kg(summary.inputQty)} resin menjadi {kg(summary.outputQty)} produk jadi dan{" "}
              {kg(summary.inputQty - summary.outputQty)} limbah. Tebal aliran sebanding dengan massa.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ───── KONSEP ───── */}
      <section aria-labelledby="konsep" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-24 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <SectionHeading id="konsep" title="Dua aliran yang dicatat berdampingan">
              Akuntansi biaya biasa hanya melihat satu angka: berapa biaya untuk menghasilkan barang jadi. MFCA mencatat
              aliran fisik dan aliran biaya di setiap titik proses, lalu memisahkan apa yang menjadi produk dari apa
              yang menjadi limbah.
            </SectionHeading>

            <dl className="space-y-5">
              <div className="border-l-2 border-brand-700 pl-4">
                <dt className="text-sm font-semibold text-brand-950">Aliran fisik</dt>
                <dd className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Kuantitas dalam kg atau unit yang masuk, keluar sebagai produk, dan keluar sebagai limbah di tiap
                  Quantity Center.
                </dd>
              </div>
              <div className="border-l-2 pl-4" style={{ borderColor: WASTE }}>
                <dt className="text-sm font-semibold text-brand-950">Aliran biaya</dt>
                <dd className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Rupiah yang mengikuti massa. Bagian yang keluar sebagai limbah disebut biaya produk negatif.
                </dd>
              </div>
            </dl>

            <ul className="divide-y divide-border border-y border-border">
              {categories.map((c) => (
                <li key={c.key} className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                  <span className="text-sm font-semibold text-brand-950">{c.label}</span>
                  <span className="text-sm text-text-secondary sm:col-span-2">{c.note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <p className="mb-3 text-sm text-text-secondary">
              Data yang sama, dua cara membukukan. Pindahkan pilihan untuk melihat bagian yang selama ini tersembunyi.
            </p>
            <CostLens summary={summary} />
          </div>
        </div>
      </section>

      {/* ───── CONTOH ───── */}
      <section aria-labelledby="contoh" className="relative z-10 border-y border-border bg-surface">
        <div className="mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-24 lg:px-12">
          <SectionHeading id="contoh" title="Buka satu Quantity Center">
            Quantity Center adalah titik proses yang input dan outputnya bisa ditimbang. Pilih pusat untuk melihat
            selisih massanya dan ke mana tiap kategori biaya dialokasikan. Biaya yang lolos dari satu pusat terbawa
            sebagai material di pusat berikutnya.
          </SectionHeading>
          <div className="mt-12">
            <CenterInspector centers={centers} />
          </div>
        </div>
      </section>

      {/* ───── DAMPAK ───── */}
      <section aria-labelledby="dampak" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-24 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-6">
            <h2 id="dampak" className="text-3xl font-bold leading-tight tracking-tight text-brand-950 sm:text-4xl">
              Biaya produk negatif batch ini {juta(summary.negativeCost)}, setara{" "}
              {summary.negativeToProfit.toFixed(1).replace(".", ",")} kali laba kotornya.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary">
              Dengan pembukuan konvensional, harga pokok {rupiah(summary.unitCost)} per kg tampak wajar. MFCA
              menunjukkan bahwa {rupiah(summary.negativePerKg)} dari angka itu membayar material, energi, dan tenaga
              kerja yang tidak pernah menjadi produk. Setiap penurunan limbah langsung menambah margin, tanpa menaikkan
              harga jual.
            </p>
          </div>

          <div className="lg:col-span-6">
            <dl className="divide-y divide-border border-y border-brand-950/20 font-mono text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-text-secondary">
                  Pendapatan ({kg(summary.outputQty)} x {rupiah(SELLING_PRICE_PER_KG)})
                </dt>
                <dd className="font-semibold text-brand-950">{juta(summary.revenue)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-text-secondary">Total biaya batch</dt>
                <dd className="font-semibold text-brand-950">{juta(summary.totalCost)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-text-secondary">Laba kotor (margin {percent(summary.margin)})</dt>
                <dd className="font-semibold text-brand-700">{juta(summary.grossProfit)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-text-secondary">
                  Di dalam total biaya: produk negatif ({percent(summary.negativeShare)})
                </dt>
                <dd className="font-semibold" style={{ color: WASTE }}>
                  {juta(summary.negativeCost)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-text-secondary">
              Angka ilustrasi lini film kemasan. Di ruang kerja, data pabrik Anda menggantikannya.
            </p>
          </div>
        </div>
      </section>

      {/* ───── ALUR KERJA ───── */}
      <section aria-labelledby="alur-kerja" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-24 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-8">
              <div className="rounded-card border border-border bg-surface p-2 shadow-2xl shadow-brand-950/10">
                <div className="flex items-center justify-between rounded-t-[10px] border-b border-border bg-canvas px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-700/50" />
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-700/20" />
                  </div>
                  <span className="font-mono text-[11px] tracking-wider text-text-secondary">Jejak Material</span>
                  <span className="w-4" />
                </div>
                <div className="relative h-[260px] w-full overflow-hidden rounded-b-[10px] bg-brand-100 sm:h-[400px]">
                  <Image
                    src="/images/dashboard-mockup.png"
                    alt="JejakMaterial Workspace Preview"
                    fill
                    className="object-cover object-top"
                  />
                </div>
              </div>
              <p className="mt-3 text-sm text-text-secondary">Tampilan ruang kerja: alur material dan efisiensi per lini.</p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <SectionHeading id="alur-kerja" title="Dari catatan lantai produksi ke daftar prioritas" />
            <ol className="mt-10 space-y-0 border-l border-border">
              {steps.map((s, i) => (
                <li key={s.title} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand-900 font-mono text-[11px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <h3 className="text-base font-semibold text-brand-950">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-20 lg:px-12">
        <div className="grid gap-10 rounded-card bg-brand-950 px-8 py-14 sm:px-14 lg:grid-cols-2 lg:items-center">
          <div className="space-y-5">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Mulai dari satu lini, bukan seluruh pabrik.
            </h2>
            <p className="text-sm leading-relaxed text-brand-100/70 sm:text-base">
              Kirim ringkasan lini yang paling banyak membuang material. Tim kami membantu menentukan Quantity Center
              pertama dan data apa yang perlu disiapkan.
            </p>
            <a
              href="mailto:support@jejakmaterial.io"
              className="inline-flex rounded-card bg-surface px-7 py-3.5 text-sm font-semibold text-brand-950 transition hover:bg-brand-100"
            >
              Diskusikan lini pertama Anda
            </a>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">Siapkan empat hal ini</p>
            <ul className="mt-4 divide-y divide-brand-700/40 border-y border-brand-700/40">
              {prepareList.map((item) => (
                <li key={item} className="py-3 text-sm text-brand-100/80">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 border-t border-border px-6 py-6 text-xs text-text-secondary sm:flex-row lg:px-12">
        <p>&copy; {new Date().getFullYear()} JejakMaterial. All rights reserved.</p>
        <p className="font-mono">Industrial Grade B2B Architecture</p>
      </footer>
    </main>
  );
}