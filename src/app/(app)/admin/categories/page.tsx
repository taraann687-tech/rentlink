import type { Metadata } from "next";
import { FolderPlus, Settings2, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { adminCategoryAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Property categories" };

export default async function AdminCategoriesPage() {
  await requireRole("ADMIN");

  const [categories, listingCounts] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.property.groupBy({
      by: ["propertyType"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  const countFor = (slug: string) =>
    listingCounts.find((row) => row.propertyType === slug)?._count._all ?? 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Taxonomy"
        title="Property categories"
        description="These categories appear in the property type dropdown and the public search filters. Only active categories are offered to landlords."
        actions={<Badge tone="brand">{categories.length} categories</Badge>}
      />

      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink">
          <FolderPlus className="size-4 text-brand" /> Add a category
        </h2>
        <p className="mt-0.5 text-[12.5px] text-slate-500">
          Keep names short and descriptive. The slug is generated automatically.
        </p>

        <form action={adminCategoryAction} className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
          <input type="hidden" name="mode" value="create" />
          <div>
            <Label htmlFor="new-name">Category name</Label>
            <Input
              id="new-name"
              name="name"
              required
              minLength={3}
              maxLength={60}
              placeholder="e.g. 5 Bedroom Townhouse"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="new-description">Description (optional)</Label>
            <Input
              id="new-description"
              name="description"
              maxLength={300}
              placeholder="Shown as a hint in the listing form"
              className="mt-1.5"
            />
          </div>
          <Button type="submit" className="sm:mb-0">
            <FolderPlus className="size-4" /> Add category
          </Button>
        </form>
      </section>

      <section className="space-y-3">
        {categories.map((category) => (
          <article key={category.id} className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-canvas text-brand">
                <Tags className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-ink">{category.name}</p>
                <p className="font-mono text-[10.5px] text-slate-400">{category.slug}</p>
              </div>
              <Badge tone={category.active ? "green" : "slate"}>
                {category.active ? "Active" : "Hidden"}
              </Badge>
              <Badge tone="default">{countFor(category.slug)} listings</Badge>
            </div>

            <form
              action={adminCategoryAction}
              className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-[1fr_1.6fr_auto_auto] sm:items-end"
            >
              <input type="hidden" name="mode" value="update" />
              <input type="hidden" name="categoryId" value={category.id} />
              <div>
                <Label htmlFor={`name-${category.id}`}>Name</Label>
                <Input
                  id={`name-${category.id}`}
                  name="name"
                  defaultValue={category.name}
                  required
                  minLength={3}
                  maxLength={60}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor={`description-${category.id}`}>Description</Label>
                <Input
                  id={`description-${category.id}`}
                  name="description"
                  defaultValue={category.description ?? ""}
                  maxLength={300}
                  className="mt-1.5"
                />
              </div>
              <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-[12px] font-medium text-slate-600">
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={category.active}
                  className="size-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                Active
              </label>
              <Button type="submit" variant="secondary" size="sm" className="h-10">
                <Settings2 className="size-3.5" /> Save
              </Button>
            </form>

            <p className="mt-2 text-[10.5px] text-slate-400">
              Created {formatDate(category.createdAt)} · sort order {category.sortOrder}
            </p>
          </article>
        ))}
      </section>

      <p className="text-[11.5px] leading-5 text-slate-400">
        Hiding a category does not change existing listings — they keep their current type but the
        category disappears from new-listing options.
      </p>
    </div>
  );
}
