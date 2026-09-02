import NextAuth, { DefaultSession, DefaultUser } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      roles?: string[];
      tenantId: string | null;
      tenantSubdomain?: string | null;
      permissions?: string[];
      firstName: string;
      lastName: string;
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    role: string;
    roles?: string[];
    tenantId: string | null;
    tenantSubdomain?: string | null;
    firstName: string;
    lastName: string;
  }
}
