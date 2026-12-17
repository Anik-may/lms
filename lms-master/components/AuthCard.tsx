import Brand from "@/components/Brand";
import { BigScribble } from "@/components/Decor";

/** A small centered card for the signed-out pages (forgot / reset password). */
export default function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-white px-4 py-10">
      <BigScribble className="-left-24 top-10 w-[40rem]" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center"><Brand href="/" /></div>
        <div className="rounded-xl bg-surface p-8 sm:p-11">{children}</div>
        <p className="mt-6 text-center font-hand text-2xl text-slate-600">Learning today. Leading tomorrow.</p>
      </div>
    </main>
  );
}
