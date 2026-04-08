import Link from "next/link";

type UnauthorizedPageProps = {
  searchParams?: Promise<{ from?: string }>;
};

export default async function UnauthorizedPage({ searchParams }: UnauthorizedPageProps) {
  const params = await searchParams;
  const fromPath = params?.from ?? "";

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[760px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-6 py-8 sm:px-8 sm:py-10">
        <p className="font-serif text-3xl text-[#2a2218]">Access denied</p>
        <p className="mt-3 text-sm leading-7 text-[#65523a]">
          Your account role does not have access to this route.
          {fromPath ? ` Requested path: ${fromPath}` : ""}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Go home
          </Link>
          <Link
            href="/login"
            className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Sign in with a different account
          </Link>
        </div>
      </div>
    </main>
  );
}
