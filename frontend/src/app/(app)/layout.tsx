import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { SessionProvider } from "@/components/auth/session-provider";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <SessionProvider user={user}>
      <div className="flex min-h-screen bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar />
          <main className="page-surface flex-1 px-4 py-5 pb-28 sm:px-6 sm:py-7 lg:px-8 lg:pb-8">
            <div className="enter-soft mx-auto w-full max-w-[92rem]">{children}</div>
          </main>
        </div>
      </div>
    </SessionProvider>
  );
}
