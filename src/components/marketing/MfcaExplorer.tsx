"use client";

import { useState } from "react";
import {
  categories,
  juta,
  kg,
  percent,
  rupiah,
  type CenterResult,
  type Summary,
} from "@/constants/mfca";

const WASTE = "#B83B3B";
const bar = "transition-transform duration-700 ease-out motion-reduce:transition-none";

const modes = [
  { id: "konvensional", label: "Akuntansi konvensional" },
  { id: "mfca", label: "MFCA" },
] as const;

type Mode = (typeof modes)[number]["id"];

export function CostLens({ summary }: { summary: Summary }) {
  const [mode, setMode] = useState<Mode>("konvensional");
  const isMfca = mode === "mfca";

  return (
    <div className="rounded-card border border-border bg-surface p-5 sm:p-7">
      <div
        role="group"
        aria-label="Metode pembukuan"
        className="inline-flex rounded-input border border-border bg-canvas p-1"
      >
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`rounded-[6px] px-3.5 py-2 text-xs font-semibold transition motion-reduce:transition-none sm:text-sm ${
              mode === m.id ? "bg-brand-900 text-white" : "text-text-secondary hover:text-brand-900"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-7">
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <span className="text-text-secondary">Total biaya satu batch</span>
          <span className="font-mono font-semibold text-brand-950">{rupiah(summary.totalCost)}</span>
        </div>

        <div className="relative mt-2 h-14 overflow-hidden rounded-input bg-brand-900">
          <div
            aria-hidden
            className={`absolute inset-0 origin-right ${bar}`}
            style={{ backgroundColor: WASTE, transform: `scaleX(${isMfca ? summary.negativeShare : 0})` }}
          />
        </div>

        <div aria-live="polite" className="mt-5 grid gap-5 sm:grid-cols-2">
          {isMfca ? (
            <>
              <div className="border-l-2 border-brand-700 pl-4">
                <p className="text-xs text-text-secondary">Biaya produk jadi</p>
                <p className="mt-1 font-mono text-xl font-semibold text-brand-950">{juta(summary.productCost)}</p>
                <p className="mt-1 text-sm text-text-secondary">{percent(1 - summary.negativeShare)} dari total biaya.</p>
              </div>
              <div className="border-l-2 pl-4" style={{ borderColor: WASTE }}>
                <p className="text-xs text-text-secondary">Biaya produk negatif</p>
                <p className="mt-1 font-mono text-xl font-semibold" style={{ color: WASTE }}>
                  {juta(summary.negativeCost)}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {percent(summary.negativeShare)} dari total. Tiap kg produk jadi menanggung {rupiah(summary.negativePerKg)} untuk massa yang tidak terjual.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="border-l-2 border-brand-700 pl-4">
                <p className="text-xs text-text-secondary">Harga pokok per kg</p>
                <p className="mt-1 font-mono text-xl font-semibold text-brand-950">{rupiah(summary.unitCost)}</p>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                Seluruh {juta(summary.totalCost)} dibagi rata ke {kg(summary.outputQty)} produk jadi. Limbah tidak punya baris sendiri, jadi biayanya tidak pernah muncul di laporan.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CenterInspector({ centers }: { centers: CenterResult[] }) {
  const [active, setActive] = useState(0);
  const center = centers[active];
  const negativeShare = center.negativeCost / center.totalCost;

  const quantities = [
    { label: "Input", value: center.qtyIn, color: "#174A35" },
    { label: "Produk", value: center.qtyOut, color: "#26734D" },
    { label: "Limbah", value: center.qtyWaste, color: WASTE },
  ];

  return (
    <div>
      <div role="tablist" aria-label="Pusat kuantitas" className="grid gap-2 sm:grid-cols-3">
        {centers.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-input border px-4 py-3 text-left transition motion-reduce:transition-none ${
              i === active
                ? "border-brand-900 bg-brand-900 text-white"
                : "border-border bg-surface text-brand-950 hover:border-brand-700/50"
            }`}
          >
            <span className="font-mono text-xs opacity-70">QC{c.id}</span>
            <span className="block text-sm font-semibold">{c.name}</span>
            <span className={`block text-xs ${i === active ? "text-brand-100/80" : "text-text-secondary"}`}>
              {kg(c.qtyWaste)} jadi limbah
            </span>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-4 grid gap-px overflow-hidden rounded-card border border-border bg-border lg:grid-cols-5">
        <div className="bg-surface p-5 sm:p-7 lg:col-span-2">
          <p className="text-sm font-semibold text-brand-950">{center.process}</p>
          <p className="mt-1 text-sm text-text-secondary">{center.wasteNote}</p>

          <ul className="mt-6 space-y-4">
            {quantities.map((q) => (
              <li key={q.label}>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">{q.label}</span>
                  <span className="font-mono font-semibold text-brand-950">{kg(q.value)}</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-brand-100">
                  <div
                    className={`h-full origin-left rounded-full ${bar}`}
                    style={{ backgroundColor: q.color, transform: `scaleX(${q.value / center.qtyIn})` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-surface p-5 sm:p-7 lg:col-span-3">
          <div className="flex items-baseline justify-between text-xs text-text-secondary">
            <span>Kategori biaya</span>
            <span>
              <span className="text-brand-700">Produk</span> / <span style={{ color: WASTE }}>Produk negatif</span>
            </span>
          </div>

          <ul className="mt-3 divide-y divide-border">
            {categories.map((cat) => {
              const cost = center.costs[cat.key];
              const productShare = cost.total === 0 ? 0 : cost.product / cost.total;
              return (
                <li key={cat.key} className="py-3">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-brand-950">{cat.label}</span>
                    <span className="font-mono text-text-secondary">{rupiah(cost.total)}</span>
                  </div>
                  <div className="relative mt-2 h-2.5 overflow-hidden rounded-full" style={{ backgroundColor: WASTE }}>
                    <div
                      aria-hidden
                      className={`absolute inset-0 origin-left rounded-full bg-brand-700 ${bar}`}
                      style={{ transform: `scaleX(${productShare})` }}
                    />
                  </div>
                  <p className="mt-1.5 text-right font-mono text-xs" style={{ color: WASTE }}>
                    {rupiah(cost.negative)} jadi produk negatif
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="mt-2 flex items-baseline justify-between border-t border-brand-950/20 pt-4 text-sm">
            <span className="font-semibold text-brand-950">Biaya produk negatif pusat ini</span>
            <span className="font-mono font-semibold" style={{ color: WASTE }}>
              {rupiah(center.negativeCost)} ({percent(negativeShare)})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}