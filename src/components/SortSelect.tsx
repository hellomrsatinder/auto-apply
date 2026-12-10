"use client";

export default function SortSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <select
      name="sort"
      defaultValue={defaultValue}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm"
    >
      <option value="newest">Newest</option>
      <option value="salary">Highest salary</option>
    </select>
  );
}
