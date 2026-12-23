"use server";

import { revalidatePath } from "next/cache";

import { createActionGuard } from "@/lib/action-guard";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import { type tApiResponse } from "@/types/api";
import { requireFullAccount } from "@/app/data/user/require-full-account";

const isBlocked = createActionGuard({ max: 20 });

export async function updateCertificateVisibilityAction({
  showCertificatesPublicly,
}: {
  showCertificatesPublicly: boolean;
}): Promise<tApiResponse<null>> {
  const session = await requireFullAccount();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests. Please try again later.", null);
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { showCertificatesPublicly },
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/certificates");
    revalidatePath("/certificates");

    return successResponse(
      showCertificatesPublicly
        ? "Certificates are now public"
        : "Certificates are now private",
      null,
    );
  } catch {
    return errorResponse("Failed to update certificate visibility", null);
  }
}
