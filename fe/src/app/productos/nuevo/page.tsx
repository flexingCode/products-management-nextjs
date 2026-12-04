import { CatalogHeader } from "../components/catalog-header";
import { ProductForm } from "../components/product-form";

export default function NewProductPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <CatalogHeader title="Nuevo producto" />
      <ProductForm />
    </main>
  );
}
