import { prisma } from "./prisma";

/**
 * Records an administrative action in the audit log.
 */
export async function logAction(
  adminId: string | undefined, 
  action: string, 
  entity: string, 
  entityId?: string, 
  details?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId,
        details: details ? JSON.stringify(details) : undefined,
      },
    });
  } catch (error) {
    console.error("[AuditLog Error]", error);
    // We don't throw here to ensure the main transaction completes even if logging fails
  }
}
