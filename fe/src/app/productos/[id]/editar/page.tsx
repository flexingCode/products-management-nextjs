import { Suspense } from "react";
import { CatalogHeader } from "../../components/catalog-header";
import { ProductForm } from "../../components/product-form";
import { RequireWriter } from "../../components/require-writer";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditProductPage({ params }: EditProductPageProps) {
  return (
    <RequireWriter>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
        <CatalogHeader title="Editar producto" />
        <Suspense fallback={<p className="text-zinc-600">Cargando formulario…</p>}>
          <EditProductContent params={params} />
        </Suspense>
      </main>
    </RequireWriter>
  );
}

async function EditProductContent({ params }: EditProductPageProps) {
  const { id } = await params;
  return <ProductForm productId={Number(id)} />;
}
