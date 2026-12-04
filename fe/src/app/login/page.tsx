import { LoginForm } from "./components/login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Prueba técnica
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Iniciar sesión</h1>
      </div>
      <LoginForm />
    </main>
  );
}
