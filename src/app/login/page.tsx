import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in | CMS", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-paper p-6">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-[0_20px_60px_-30px_rgba(20,17,15,0.4)] sm:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/site/logo-1.webp" alt="" className="mb-6 size-12" />
        <h1 className="font-wide text-3xl font-black uppercase leading-none">Studio sign-in</h1>
        <p className="mb-8 mt-3 text-muted">We&rsquo;ll email a 6-digit code to the site owner&rsquo;s inbox.</p>
        <LoginForm />
      </div>
    </main>
  );
}
