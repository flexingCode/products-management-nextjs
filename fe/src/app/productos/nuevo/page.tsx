import { CatalogHeader } from "../components/catalog-header";
import { ProductForm } from "../components/product-form";
import { RequireWriter } from "../components/require-writer";

export default function NewProductPage() {
  return (
    <RequireWriter>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
        <CatalogHeader title="Nuevo producto" />
        <ProductForm />
      </main>
    </RequireWriter>
  );
}
