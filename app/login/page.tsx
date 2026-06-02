import AuthForm from "@/components/AuthForm";
import { AlertCircle } from "lucide-react";
import { use } from "react";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; message?: string }>;
}) {
  const params = use(searchParams);
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 lg:px-8">
      {params.message && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-blue-600" aria-hidden />
          <p className="text-sm text-blue-900">{params.message}</p>
        </div>
      )}
      <AuthForm mode="login" redirect={params.redirect} />
    </div>
  );
}
