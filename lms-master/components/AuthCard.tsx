import Brand from "@/components/Brand";

/** A small centered card for the signed-out pages (forgot / reset password). */
export default function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 bg-dots px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Brand href="/" /></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-pop">{children}</div>
        <p className="mt-6 text-center text-xs text-slate-500">Learning today. Leading tomorrow.</p>
      </div>
    </main>
  );
}
