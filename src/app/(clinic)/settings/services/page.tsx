import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AddServiceForm } from "./AddServiceForm";
import { ToggleServiceButton } from "./ToggleServiceButton";
import { Badge } from "@/components/ui/badge";

export default async function ServicesPage() {
  const session = await auth();
  if (!session?.user?.tenantId) {
    redirect("/auth/login");
  }

  const tenantId = session.user.tenantId;

  const services = await prisma.withTenantContext(tenantId, async (tx) => {
    return tx.service.findMany({
      orderBy: { createdAt: "desc" },
    });
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-900">Service Catalog</h2>
            <p className="text-sm text-gray-500 mt-1">Manage billable services and their pricing.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 border-b text-gray-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">Service Name</th>
                  <th className="px-6 py-4 font-semibold">Price (ETB)</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {services.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      No services found in the catalog.
                    </td>
                  </tr>
                ) : (
                  services.map((service) => (
                    <tr key={service.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{service.name}</td>
                      <td className="px-6 py-4 font-mono font-medium text-blue-600">
                        {Number(service.price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={service.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}>
                          {service.isActive ? "Active" : "Disabled"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ToggleServiceButton serviceId={service.id} isActive={service.isActive} />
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
        <AddServiceForm />
      </div>
    </div>
  );
}
