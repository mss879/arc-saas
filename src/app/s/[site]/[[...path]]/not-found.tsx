export default function SiteNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 px-6 text-center text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold">This site isn&apos;t live yet</h1>
      <p className="mt-3 max-w-md text-neutral-400">
        The site you&apos;re looking for hasn&apos;t been published, or the
        address is wrong.
      </p>
      <p className="mt-8 text-sm text-neutral-500">
        Powered by <span className="font-semibold text-neutral-300">Ember</span>
      </p>
    </div>
  );
}
