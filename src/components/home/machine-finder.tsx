"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { EQUIPMENT_TYPE_LABELS } from "@/lib/constants";
import { useT } from "@/components/i18n";

type Brand = {
  id: string;
  name: string;
  slug: string;
  machineModels: { id: string; name: string; type: string }[];
};

export function MachineFinder({ brands }: { brands: Brand[] }) {
  const tr = useT();
  const router = useRouter();
  const [brandSlug, setBrandSlug] = useState("");
  const [modelId, setModelId] = useState("");

  const selectedBrand = useMemo(() => brands.find((b) => b.slug === brandSlug), [brands, brandSlug]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (brandSlug) params.set("marca", brandSlug);
    if (modelId) params.set("modelo", modelId);
    router.push(`/loja?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <div>
        <Select
          value={brandSlug}
          onChange={(e) => {
            setBrandSlug(e.target.value);
            setModelId("");
          }}
          aria-label={tr("Marca do equipamento")}
        >
          <option value="">{tr("Marca do Equipamento")}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Select
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          disabled={!selectedBrand}
          aria-label={tr("Modelo do equipamento")}
        >
          <option value="">{selectedBrand ? tr("Modelo") : tr("Selecione a marca primeiro")}</option>
          {selectedBrand?.machineModels.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} · {tr(EQUIPMENT_TYPE_LABELS[m.type as keyof typeof EQUIPMENT_TYPE_LABELS])}
            </option>
          ))}
        </Select>
      </div>
      <Button type="submit" size="lg" className="justify-center">
        <Search size={17} />
        {tr("Procurar Peças")}
      </Button>
    </form>
  );
}
