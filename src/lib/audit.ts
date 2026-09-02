import { prisma } from "./prisma";

interface AuditLogParams {
  tenantId?: string | null;
  userId?: string | null;
  action: string;
  resource: string;
  resourceId: string;
  metadata?: any;
}

/**
 * Reusable utility to securely log auditable actions.
 * Executes via `withBypassRls` to guarantee the log is written independently
 * of complex tenant restrictions or if a primary RLS constraint is overly restrictive.
 */
export async function logAuditAction(params: AuditLogParams) {
  try {
    await prisma.withBypassRls(async (tx) => {
      await tx.auditLog.create({
        data: {
          tenantId: params.tenantId || null,
          userId: params.userId || null,
          action: params.action,
          resource: params.resource,
          resourceId: params.resourceId,
          metadata: params.metadata ? params.metadata : undefined,
        },
      });
    });
  } catch (error) {
    // In production, send this to an external monitoring service like Sentry or Datadog
    console.error("Critical: Failed to write audit log", error);
  }
}
