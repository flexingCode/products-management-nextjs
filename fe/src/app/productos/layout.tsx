import type { ReactNode } from "react";
import { RequireSession } from "./components/require-session";

type ProductsLayoutProps = {
  children: ReactNode;
};

export default function ProductsLayout({ children }: ProductsLayoutProps) {
  return <RequireSession>{children}</RequireSession>;
}
