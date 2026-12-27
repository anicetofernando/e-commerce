"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { WishlistButton } from "@/components/product/wishlist-button";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n";

export function ProductActions({
  product,
  initialWishlisted,
  quoteOnly = false,
}: {
  quoteOnly?: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    price: number;
    image: string;
    stockQuantity: number;
  };
  initialWishlisted: boolean;
}) {
  const tr = useT();
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stockQuantity <= 0;

  if (quoteOnly) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button href={`/cotacao?produto=${product.slug}`} size="lg">
          {tr("Pedir Cotação")}
        </Button>
        <WishlistButton productId={product.id} initialWishlisted={initialWishlisted} variant="full" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!outOfStock && (
        <div className="flex items-center rounded-md border border-ink-200">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-11 w-10 items-center justify-center text-ink-600 hover:text-brand-600"
            aria-label={tr("Diminuir quantidade")}
          >
            <Minus size={15} />
          </button>
          <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
            className="flex h-11 w-10 items-center justify-center text-ink-600 hover:text-brand-600"
            aria-label={tr("Aumentar quantidade")}
          >
            <Plus size={15} />
          </button>
        </div>
      )}

      <AddToCartButton product={product} quantity={quantity} size="lg" />
      <WishlistButton productId={product.id} initialWishlisted={initialWishlisted} variant="full" />
    </div>
  );
}
