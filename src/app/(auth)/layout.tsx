import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4">
      {/* Soft pastel wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(600px circle at 18% 12%, rgba(158,184,250,0.28), transparent 60%), radial-gradient(700px circle at 82% 88%, rgba(240,168,222,0.22), transparent 60%)",
        }}
      />
      <Link
        href="/"
        className="absolute left-6 top-6 text-lg font-extrabold lowercase tracking-tight text-foreground"
      >
        ember
      </Link>
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
