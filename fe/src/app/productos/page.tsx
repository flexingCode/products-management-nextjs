import { CatalogHeader } from "./components/catalog-header";
import { ProductList } from "./components/product-list";

export default function ProductsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10">
      <CatalogHeader title="Productos" />
      <ProductList />
    </main>
  );
}
