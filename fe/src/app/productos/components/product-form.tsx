"use client";

import { Button } from "@/components/button";
import type { ProductWrite } from "../services/catalog-api";
import { useProductForm } from "../hooks/use-product-form";

type ProductFormProps = {
  productId?: number;
};

export function ProductForm({ productId }: ProductFormProps) {
  const form = useProductForm(productId);

  if (form.loading) {
    return <p className="text-zinc-600">Cargando formulario…</p>;
  }

  return (
    <form
      className="flex max-w-xl flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
    >
      {form.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {form.field ? `${form.field}: ` : ""}
          {form.error}
        </p>
      ) : null}
      <TextField
        label="Descripción"
        name="upcDescription"
        value={form.values.upcDescription}
        onChange={form.changeField}
      />
      <TextField
        label="Código UPC"
        name="upcCode"
        value={form.values.upcCode}
        onChange={form.changeField}
      />
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Categoría</span>
        <select
          className="rounded-md border border-zinc-300 px-3 py-2"
          value={form.values.categoryCode}
          onChange={(event) => void form.changeCategory(event.target.value)}
        >
          <option value="">Selecciona una categoría</option>
          {form.categories.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Subcategoría</span>
        <select
          className="rounded-md border border-zinc-300 px-3 py-2"
          value={form.values.subCategoryCode}
          onChange={(event) =>
            form.changeField("subCategoryCode", event.target.value)
          }
        >
          <option value="">Selecciona una subcategoría</option>
          {form.subcategories.map((code) => (
            <option key={code || "(vacia)"} value={code}>
              {code || "(sin código)"}
            </option>
          ))}
        </select>
      </label>
      <TextField
        label="Fecha de alta (UTC ISO)"
        name="dateAdded"
        value={form.values.dateAdded}
        onChange={form.changeField}
      />
      <TextField
        label="Alta por"
        name="addedBy"
        value={form.values.addedBy}
        onChange={form.changeField}
      />
      <TextField
        label="Fecha de modificación (UTC ISO)"
        name="updatedDate"
        value={form.values.updatedDate}
        onChange={form.changeField}
      />
      <TextField
        label="Modificado por"
        name="modifiedBy"
        value={form.values.modifiedBy}
        onChange={form.changeField}
      />
      <div>
        <Button label="Guardar" type="submit" />
      </div>
    </form>
  );
}

type TextFieldProps = {
  label: string;
  name: keyof ProductWrite;
  value: string;
  onChange: (name: keyof ProductWrite, value: string) => void;
};

function TextField({ label, name, value, onChange }: TextFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <input
        className="rounded-md border border-zinc-300 px-3 py-2"
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </label>
  );
}
