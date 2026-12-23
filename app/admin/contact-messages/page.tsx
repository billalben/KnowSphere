import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";

import { ContactMessagesList } from "./_components/ContactMessagesList";
import { ContactMessagesListSkeleton } from "./_components/ContactMessagesListSkeleton";

export default function ContactMessagesPage() {
  return (
    <>
      <PageHeader title="Contact Messages" />

      <Suspense fallback={<ContactMessagesListSkeleton />}>
        <ContactMessagesList />
      </Suspense>
    </>
  );
}
