import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { InviteStaffForm } from "./InviteStaffForm";
import { Badge } from "@/components/ui/badge";
import { UserCheck } from "lucide-react";

export default async function StaffManagementPage() {
  const session = await auth();
  
  if (!session?.user?.tenantId) {
    redirect("/auth/login");
  }

  // RBAC Guard: Only Clinic Admins can access the Staff Directory
  if (session.user.role !== "CLINIC_ADMIN") {
    redirect("/dashboard");
  }

  const tenantId = session.user.tenantId;

  const users = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.user.findMany({
      orderBy: { firstName: "asc" }
    });
  });

  // Helper to color code roles
  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'CLINIC_ADMIN': return 'bg-rose-100 text-rose-700 hover:bg-rose-200';
      case 'DOCTOR': return 'bg-blue-100 text-blue-700 hover:bg-blue-200';
      case 'CASHIER': return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200';
      case 'PHARMACIST': return 'bg-purple-100 text-purple-700 hover:bg-purple-200';
      case 'LAB_TECH': return 'bg-amber-100 text-amber-700 hover:bg-amber-200';
      default: return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Staff & Roles</h1>
        <p className="text-gray-500">Manage clinic personnel, access control, and department assignments.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-gray-400" /> Active Personnel Directory
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b text-gray-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Name</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        No staff members found.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {user.email}
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={getRoleBadgeColor(user.role)}>
                            {user.role.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <InviteStaffForm />
        </div>
      </div>
    </div>
  );
}
