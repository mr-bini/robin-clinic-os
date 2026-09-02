export const ROLES = {
  PLATFORM_ADMIN: "platform_admin",
  CLINIC_ADMIN: "clinic_admin",
  DOCTOR: "doctor",
  NURSE: "nurse",
  CASHIER: "cashier",
  LAB_TECH: "lab_tech",
  PHARMACIST: "pharmacist",
  RECEPTIONIST: "receptionist",
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export const PERMISSIONS = {
  // Patients
  PATIENTS_VIEW: "patients.view",
  PATIENTS_CREATE: "patients.create",
  PATIENTS_EDIT: "patients.edit",
  
  // EMR / Doctor
  EMR_VIEW: "emr.view",
  EMR_WRITE: "emr.write",
  
  // Billing
  BILLING_VIEW: "billing.view",
  BILLING_CREATE_INVOICE: "billing.create_invoice",
  
  // Lab
  LAB_VIEW: "lab.view",
  LAB_ENTER_RESULTS: "lab.enter_results",
  
  // Pharmacy
  PHARMACY_VIEW: "pharmacy.view",
  PHARMACY_DISPENSE: "pharmacy.dispense",

  // Queue
  QUEUE_MANAGE: "queue.manage",
  
  // Admin
  CLINIC_SETTINGS: "clinic.settings",
  PLATFORM_MANAGE: "platform.manage",
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.PLATFORM_ADMIN]: [PERMISSIONS.PLATFORM_MANAGE],
  [ROLES.CLINIC_ADMIN]: [
    PERMISSIONS.PATIENTS_VIEW, PERMISSIONS.PATIENTS_CREATE, PERMISSIONS.PATIENTS_EDIT,
    PERMISSIONS.EMR_VIEW, PERMISSIONS.BILLING_VIEW, PERMISSIONS.LAB_VIEW,
    PERMISSIONS.PHARMACY_VIEW, PERMISSIONS.QUEUE_MANAGE, PERMISSIONS.CLINIC_SETTINGS
  ],
  [ROLES.DOCTOR]: [
    PERMISSIONS.PATIENTS_VIEW, PERMISSIONS.EMR_VIEW, PERMISSIONS.EMR_WRITE,
    PERMISSIONS.LAB_VIEW, PERMISSIONS.PHARMACY_VIEW
  ],
  [ROLES.NURSE]: [
    PERMISSIONS.PATIENTS_VIEW, PERMISSIONS.EMR_VIEW, PERMISSIONS.QUEUE_MANAGE
  ],
  [ROLES.CASHIER]: [
    PERMISSIONS.BILLING_VIEW, PERMISSIONS.BILLING_CREATE_INVOICE
  ],
  [ROLES.LAB_TECH]: [
    PERMISSIONS.LAB_VIEW, PERMISSIONS.LAB_ENTER_RESULTS
  ],
  [ROLES.PHARMACIST]: [
    PERMISSIONS.PHARMACY_VIEW, PERMISSIONS.PHARMACY_DISPENSE
  ],
  [ROLES.RECEPTIONIST]: [
    PERMISSIONS.PATIENTS_VIEW, PERMISSIONS.PATIENTS_CREATE, PERMISSIONS.QUEUE_MANAGE
  ],
};

export function getPermissionsForRole(role: string): Permission[] {
  if (role in ROLE_PERMISSIONS) {
    return ROLE_PERMISSIONS[role as Role];
  }
  return [];
}
