"use client";

type ButtonProps = {
  label: string;
  type?: "button" | "submit";
  onClick?: () => void;
};

export function Button({ label, type = "button", onClick }: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
    >
      {label}
    </button>
  );
}

export type { ButtonProps };
