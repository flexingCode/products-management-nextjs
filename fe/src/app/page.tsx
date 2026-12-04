import Link from "next/link";
import { Button } from "@/components/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Prueba técnica
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Catálogo de productos UPC
      </h1>
      <p className="max-w-xl text-lg text-zinc-600">
        Entra con tu usuario para ver el catálogo. El alta, la edición y el
        borrado siguen en pantalla para todos; la API decide quién puede
        escribir.
      </p>
      <div className="flex items-center gap-4">
        <Link href="/login" className="underline">
          Iniciar sesión
        </Link>
        <Button label="Esqueleto listo" />
      </div>
    </main>
  );
}
