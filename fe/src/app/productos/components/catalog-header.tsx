import Link from "next/link";
import { LogoutButton } from "./logout-button";

type CatalogHeaderProps = {
  title: string;
};

export function CatalogHeader({ title }: CatalogHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <nav className="flex gap-4 text-sm">
        <Link href="/productos" className="underline">
          Listado
        </Link>
        <Link href="/productos/nuevo" className="underline">
          Nuevo
        </Link>
        <LogoutButton />
      </nav>
    </header>
  );
}
