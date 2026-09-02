import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AuditDashboard() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;
  const role = session?.user?.role;

  if (!tenantId) {
    redirect("/auth/login");
  }

  // Strict role enforcement: Only clinic admins can view audit logs
  if (role !== "clinic_admin") {
    redirect("/doctor"); // Redirect unauthorized staff away
  }

  // Securely fetch AuditLog records scoped to this tenant
  const logs = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.auditLog.findMany({
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Audit Logs</h1>
        <p className="text-muted-foreground text-sm">Read-only trail of all critical system actions.</p>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No audit logs found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-soft border-b">
              <tr>
                <th className="px-4 py-3 font-medium text-muted-foreground">Date / Time</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Actor</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Action</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Resource</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Resource ID</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-soft/50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {log.createdAt.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {log.user ? `${log.user.firstName} ${log.user.lastName}` : "System"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded border">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{log.resource}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{log.resourceId}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono truncate max-w-xs">
                    {log.metadata ? JSON.stringify(log.metadata) : "{}"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
