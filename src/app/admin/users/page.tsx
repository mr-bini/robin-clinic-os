import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { UserTableClient } from "./UserTableClient";

export default async function GlobalUsersPage() {
  const users = await prisma.withBypassRls(async (tx) => {
    return tx.user.findMany({
      include: {
        tenant: true
      },
      orderBy: { email: "asc" }
    });
  });

  const tenants = await prisma.withBypassRls(async (tx) => {
    return tx.tenant.findMany({
      select: { id: true, name: true, subdomain: true },
      orderBy: { name: "asc" }
    });
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Global Users</h1>
        <p className="text-muted-foreground mt-1">Manage staff accounts across the entire platform.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>All Platform Users</CardTitle>
        </CardHeader>
        <CardContent>
          <UserTableClient users={users} tenants={tenants} />
        </CardContent>
      </Card>
    </div>
  );
}
