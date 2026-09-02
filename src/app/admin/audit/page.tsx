import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

function getActionBadge(action: string) {
  const upperAction = action.toUpperCase();
  if (upperAction.includes("CREATE") || upperAction.includes("ADD")) {
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">{action}</span>;
  }
  if (upperAction.includes("DELETE") || upperAction.includes("REMOVE") || upperAction.includes("BLOCK")) {
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">{action}</span>;
  }
  if (upperAction.includes("UPDATE") || upperAction.includes("EDIT") || upperAction.includes("RESET")) {
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">{action}</span>;
  }
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">{action}</span>;
}

export default async function AuditLogPage() {
  const logs = await prisma.withBypassRls(async (tx) => {
    return tx.auditLog.findMany({
      include: {
        user: true,
        tenant: true
      },
      orderBy: { createdAt: "desc" },
      take: 100 // Limit to recent 100 for performance
    });
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">System Audit Logs</h1>
        <p className="text-muted-foreground mt-1">Immutable record of all critical system actions.</p>
      </div>
      
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-gray-50/50 border-b">
          <CardTitle className="text-lg">Recent Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 font-semibold">Timestamp</th>
                  <th className="px-6 py-4 font-semibold">Action</th>
                  <th className="px-6 py-4 font-semibold">Actor</th>
                  <th className="px-6 py-4 font-semibold">Resource</th>
                  <th className="px-6 py-4 font-semibold">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(log => (
                  <tr key={log.id} className="bg-white hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="px-6 py-4">
                      {log.user ? (
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">{log.user.firstName} {log.user.lastName}</span>
                          <span className="text-[11px] text-gray-500">{log.user.email}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">System / Unknown</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 capitalize">{log.resource.replace(/_/g, " ")}</span>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5" title={log.resourceId}>
                          {log.resourceId.slice(0, 8)}...
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-gray-500 max-w-sm">
                      <div className="max-h-24 overflow-y-auto whitespace-pre-wrap bg-gray-50 p-2 rounded border border-gray-100">
                        {log.metadata ? JSON.stringify(log.metadata, null, 2) : "{}"}
                      </div>
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400 italic">
                      No audit logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
