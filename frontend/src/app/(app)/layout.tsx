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
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <AppTopbar />
          <main className="flex-1 bg-background p-6">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}
