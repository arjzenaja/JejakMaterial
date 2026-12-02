export type CostCategory = "material" | "energi" | "sistem" | "limbah";

export const categories: { key: CostCategory; label: string; note: string }[] = [
  {
    key: "material",
    label: "Material",
    note: "Bahan baku, bahan pembantu, dan biaya terbawa dari pusat sebelumnya.",
  },
  {
    key: "energi",
    label: "Energi",
    note: "Listrik, uap, dan bahan bakar yang dipakai proses.",
  },
  {
    key: "sistem",
    label: "Sistem",
    note: "Tenaga kerja, penyusutan mesin, dan overhead proses.",
  },
  {
    key: "limbah",
    label: "Pengelolaan limbah",
    note: "Angkut, olah, dan buang. Dibebankan penuh ke produk negatif.",
  },
];

interface CenterInput {
  name: string;
  process: string;
  qtyIn: number;
  qtyOut: number;
  wasteNote: string;
  addedMaterial: number;
  energy: number;
  system: number;
  wasteMgmt: number;
}

const centerInputs: CenterInput[] = [
  {
    name: "Ekstrusi",
    process: "Resin dilebur dan ditiup menjadi film",
    qtyIn: 1000,
    qtyOut: 940,
    wasteNote: "Purging resin saat pergantian warna dan film awal yang belum stabil.",
    addedMaterial: 18_000_000,
    energy: 3_200_000,
    system: 4_100_000,
    wasteMgmt: 450_000,
  },
  {
    name: "Cetak",
    process: "Film dicetak dengan tinta dan pelarut",
    qtyIn: 940,
    qtyOut: 868,
    wasteNote: "Film gagal registrasi warna dan sisa setup mesin cetak.",
    addedMaterial: 2_600_000,
    energy: 2_400_000,
    system: 3_300_000,
    wasteMgmt: 520_000,
  },
  {
    name: "Potong",
    process: "Film digulung ulang dan dipotong sesuai lebar",
    qtyIn: 868,
    qtyOut: 820,
    wasteNote: "Trim tepi gulungan dan inti gulungan yang tidak lolos QC.",
    addedMaterial: 0,
    energy: 1_100_000,
    system: 2_700_000,
    wasteMgmt: 310_000,
  },
];

export const SELLING_PRICE_PER_KG = 52_000;

interface CostSplit {
  product: number;
  negative: number;
  total: number;
}

export interface CenterResult extends CenterInput {
  id: number;
  qtyWaste: number;
  costs: Record<CostCategory, CostSplit>;
  productCost: number;
  negativeCost: number;
  totalCost: number;
}

export function computeCenters(): CenterResult[] {
  let carried = 0;

  return centerInputs.map((c, index) => {
    const ratio = c.qtyOut / c.qtyIn;
    const split = (total: number): CostSplit => ({
      product: total * ratio,
      negative: total * (1 - ratio),
      total,
    });

    const costs: Record<CostCategory, CostSplit> = {
      material: split(carried + c.addedMaterial),
      energi: split(c.energy),
      sistem: split(c.system),
      limbah: { product: 0, negative: c.wasteMgmt, total: c.wasteMgmt },
    };

    const productCost = costs.material.product + costs.energi.product + costs.sistem.product;
    const negativeCost = costs.material.negative + costs.energi.negative + costs.sistem.negative + c.wasteMgmt;
    carried = productCost;

    return {
      ...c,
      id: index + 1,
      qtyWaste: c.qtyIn - c.qtyOut,
      costs,
      productCost,
      negativeCost,
      totalCost: productCost + negativeCost,
    };
  });
}

export interface Summary {
  inputQty: number;
  outputQty: number;
  totalCost: number;
  productCost: number;
  negativeCost: number;
  negativeShare: number;
  negativePerKg: number;
  unitCost: number;
  revenue: number;
  grossProfit: number;
  margin: number;
  negativeToProfit: number;
}

export function summarize(centers: CenterResult[]): Summary {
  const first = centers[0];
  const last = centers[centers.length - 1];
  const totalCost = centers.reduce(
    (sum, c) => sum + c.addedMaterial + c.energy + c.system + c.wasteMgmt,
    0,
  );
  const productCost = last.productCost;
  const negativeCost = totalCost - productCost;
  const revenue = last.qtyOut * SELLING_PRICE_PER_KG;
  const grossProfit = revenue - totalCost;

  return {
    inputQty: first.qtyIn,
    outputQty: last.qtyOut,
    totalCost,
    productCost,
    negativeCost,
    negativeShare: negativeCost / totalCost,
    negativePerKg: negativeCost / last.qtyOut,
    unitCost: totalCost / last.qtyOut,
    revenue,
    grossProfit,
    margin: grossProfit / revenue,
    negativeToProfit: negativeCost / grossProfit,
  };
}

const idNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const idDecimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export const rupiah = (value: number) => `Rp ${idNumber.format(Math.round(value))}`;
export const juta = (value: number) => `Rp ${idDecimal.format(value / 1_000_000)} jt`;
export const kg = (value: number) => `${idNumber.format(value)} kg`;
export const percent = (value: number) => `${idDecimal.format(value * 100)}%`;