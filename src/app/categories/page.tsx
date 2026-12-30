import type { Metadata } from "next";
import CategoryGrid from "@/components/CategoryGrid";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description: "Browse pre-owned products by category.",
};

export default function CategoriesPage() {
  return (
    <main className="mx-auto flex max-w-7xl justify-center px-4 py-10">
      <CategoryGrid title="All Categories" />
    </main>
  );
}