import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";

export default async function ArchitecturePage() {
  const tenants = await prisma.withBypassRls(async (tx) => {
    return tx.tenant.findMany({
      include: {
        departments: {
          include: {
            users: true
          }
        },
        users: {
          where: { departmentId: null }
        },
        _count: {
          select: { patients: true, visits: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-500 bg-clip-text text-transparent">
          Platform Architecture
        </h1>
        <p className="text-muted-foreground mt-1">
          God Mode explorer of all registered clinics, departments, and personnel.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {tenants.map(tenant => (
          <Card key={tenant.id} className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50">
            {/* Clinic Header */}
            <div className="bg-slate-900 px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-inner">
                  {tenant.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{tenant.name}</h2>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs font-mono text-blue-200 bg-blue-900/50 px-2 py-0.5 rounded border border-blue-800">
                      {tenant.subdomain}.robin.com
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${tenant.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                      {tenant.isActive ? 'Active' : 'Suspended'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {tenant.billingCycle} Plan
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 text-slate-300 text-sm font-medium">
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-bold text-white leading-none">{tenant._count.patients}</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">Patients</span>
                </div>
                <div className="w-px bg-slate-700 mx-2"></div>
                <div className="flex flex-col items-end">
                  <span className="text-2xl font-bold text-white leading-none">{tenant._count.visits}</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">Visits</span>
                </div>
              </div>
            </div>

            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Departments */}
                {tenant.departments.map(dept => (
                  <div key={dept.id} className="relative rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden group hover:border-blue-300 transition-colors">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                      <h3 className="font-semibold text-gray-900">{dept.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{dept.description || "Core Department"}</p>
                    </div>
                    <div className="p-4 bg-white space-y-3">
                      {dept.users.length === 0 ? (
                        <div className="text-xs text-gray-400 italic">No staff assigned</div>
                      ) : (
                        dept.users.map(u => (
                          <div key={u.id} className="flex items-center justify-between text-sm group-hover:translate-x-1 transition-transform">
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                              <span className="font-medium text-gray-800">{u.firstName} {u.lastName}</span>
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                              {u.role.replace('_', ' ')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}

                {/* Unassigned / Global Staff */}
                <div className="relative rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden group hover:border-purple-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                  <div className="p-4 border-b border-gray-100 bg-purple-50/30">
                    <h3 className="font-semibold text-gray-900">Unassigned & Executive Staff</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Staff not bound to a specific department</p>
                  </div>
                  <div className="p-4 bg-white space-y-3">
                    {tenant.users.length === 0 ? (
                      <div className="text-xs text-gray-400 italic">No global staff</div>
                    ) : (
                      tenant.users.map(u => (
                        <div key={u.id} className="flex items-center justify-between text-sm group-hover:translate-x-1 transition-transform">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            <span className="font-medium text-gray-800">{u.firstName} {u.lastName}</span>
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                            {u.role.replace('_', ' ')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>
        ))}

        {tenants.length === 0 && (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed">
            <h3 className="text-lg font-medium text-gray-900">No Clinics Registered</h3>
            <p className="text-gray-500 mt-1">Create a tenant to see the architecture tree.</p>
          </div>
        )}
      </div>
    </div>
  );
}
