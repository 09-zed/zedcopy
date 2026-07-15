import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getWorkspaceContext } from "@/services/workspace";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const workspace = await getWorkspaceContext();

  return (
    <DashboardShell
      fullName={workspace.fullName}
      email={workspace.email}
      creditBalance={workspace.creditBalance}
      isDemo={workspace.isDemo}
    >
      {children}
    </DashboardShell>
  );
}
