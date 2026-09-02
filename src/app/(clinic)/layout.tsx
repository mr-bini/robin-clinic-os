import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClinicLayout } from "./clinic-layout";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || session.user.role === "platform_admin") {
    redirect("/auth/login");
  }

  // Fetch the actual clinic name based on the user's tenantId
  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId || "" },
    select: { name: true, bannerMessage: true },
  });

  if (!tenant) {
    redirect("/auth/login");
  }

  const user = {
    firstName: session.user.firstName || "User",
    lastName: session.user.lastName || "",
    email: session.user.email || "",
  };

  return (
    <ClinicLayout clinicName={tenant.name} user={user}>
      {tenant.bannerMessage && (
        <div className="bg-indigo-600 text-white px-4 py-3 shadow-md mb-6 rounded-md">
          <p className="text-sm font-medium text-center">{tenant.bannerMessage}</p>
        </div>
      )}
      {children}
    </ClinicLayout>
  );
}
