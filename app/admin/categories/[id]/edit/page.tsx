import { notFound } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { requireAdminView } from "@/app/data/admin/require-admin";
import prisma from "@/lib/prisma";

import { CategoryForm } from "../../_components/CategoryForm";

export const metadata = { title: "Rename category" };

type Params = Promise<{ id: string }>;

export default async function EditCategoryPage({ params }: { params: Params }) {
  await requireAdminView();
  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, name: true },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        parents={[{ label: "Categories", href: "/admin/categories" }]}
        title={category.name}
      />

      <div className="flex flex-1 justify-center">
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>Rename category</CardTitle>
            <CardDescription>
              Renaming updates the category everywhere it&apos;s used. The slug
              is regenerated from the new name.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm mode="edit" categoryId={category.id} defaultName={category.name} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}