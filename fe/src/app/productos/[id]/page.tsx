import { Suspense } from "react";
import { CatalogHeader } from "../components/catalog-header";
import { ProductDetailView } from "../components/product-detail";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <CatalogHeader title="Detalle del producto" />
      <Suspense fallback={<p className="text-zinc-600">Cargando detalle…</p>}>
        <ProductPageContent params={params} />
      </Suspense>
    </main>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { id } = await params;
  return <ProductDetailView id={Number(id)} />;
}
