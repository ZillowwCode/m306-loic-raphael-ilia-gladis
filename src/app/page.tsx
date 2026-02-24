export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black">
      <main className="flex flex-col items-center gap-8 px-6 text-center">
        <div className="flex size-20 items-center justify-center rounded-2xl bg-black text-3xl font-bold text-white shadow-lg dark:bg-white dark:text-black">
          M3
        </div>

        <div className="flex flex-col items-center gap-3">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            Hello, World!
          </h1>
          <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
            Base de développement pour le module{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              M306
            </span>{" "}
            — EPAI Fribourg
          </p>
        </div>

        <div className="mt-2 rounded-full border border-zinc-200 bg-white px-4 py-2 font-mono text-sm text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          src/app/page.tsx
        </div>
      </main>
    </div>
  );
}
