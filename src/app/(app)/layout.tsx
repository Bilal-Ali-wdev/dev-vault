import { AppShell } from "@/components/sidebar";
import { requireUser } from "@/lib/auth";
import { navData } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const a = await requireUser();
  const nav = await navData(a.user._id);
  return <AppShell nav={{ ...nav, user: { name: a.user.name, email: a.user.email } }}>{children}</AppShell>;
}
