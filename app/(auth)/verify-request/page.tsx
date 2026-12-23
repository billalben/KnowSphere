import { LoaderIcon } from "lucide-react";
import { Suspense } from "react";

import { VerifyEmailForm } from "./_components/VerifyEmailForm";

export const metadata = { title: "Enter your code" };

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center">
          <LoaderIcon className="animate-spin" />
        </div>
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
