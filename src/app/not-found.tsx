import Link from "next/link";
import { TopNav } from "@/components/ui/TopNav";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopNav />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8">
          <div className="font-mono text-xs text-orange-500">mpr-6 / err 404</div>
          <h1 className="mt-2 text-2xl font-bold text-zinc-100">
            Channel not found
          </h1>
          <p className="mt-2 font-mono text-xs text-zinc-400">
            This genre channel does not exist or is not eligible for Daily Mode.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              Browse genres
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
