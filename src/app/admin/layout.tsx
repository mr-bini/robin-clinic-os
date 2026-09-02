import * as React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AdminLayoutClient } from "./admin-layout";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "platform_admin") {
    redirect("/auth/login");
  }

  const user = {
    ...session.user,
    email: session.user.email || "",
    firstName: session.user.firstName || "",
    lastName: session.user.lastName || "",
  };

  return (
    <AdminLayoutClient user={user}>
      {children}
    </AdminLayoutClient>
  );
}
