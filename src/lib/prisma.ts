import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const basePrisma = globalThis.prismaGlobal ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = basePrisma;

export const prisma = basePrisma.$extends({
  client: {
    /**
     * Executes a callback within an interactive transaction where Postgres Row-Level Security (RLS)
     * is enforced for the provided tenantId.
     * 
     * @param tenantId The UUID of the clinic/tenant context.
     * @param callback The Prisma transaction operations to execute.
     */
    async withTenantContext<T>(
      tenantId: string,
      callback: (tx: Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">) => Promise<T>
    ): Promise<T> {
      return basePrisma.$transaction(async (tx) => {
        // Inject the tenant_id into the PostgreSQL session for this transaction.
        // We use true as the third parameter so it applies only to the local transaction scope.
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_tenant_id', $1, true)`, tenantId);
        
        return callback(tx);
      });
    },

    /**
     * Executes a callback within an interactive transaction where Postgres Row-Level Security (RLS)
     * is completely bypassed.
     * 
     * WARNING: ONLY USE THIS FOR PLATFORM-LEVEL ADMIN OPERATIONS.
     */
    async withBypassRls<T>(
      callback: (tx: Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">) => Promise<T>
    ): Promise<T> {
      return basePrisma.$transaction(async (tx) => {
        // Inject the bypass_rls flag into the PostgreSQL session for this transaction.
        await tx.$executeRawUnsafe(`SELECT set_config('app.bypass_rls', 'on', true)`);
        
        return callback(tx);
      });
    }
  },
});
