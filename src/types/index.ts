export type UserRole =
  | "platform_admin"
  | "clinic_admin"
  | "doctor"
  | "nurse"
  | "receptionist"
  | "cashier"
  | "lab_technician"
  | "lab_manager"
  | "pharmacist"
  | "accountant"
  | "radiologist"
  | "radiology_technician";

export type Permission =
  | "patients.view"
  | "patients.create"
  | "patients.update"
  | "patients.delete"
  | "appointments.view"
  | "appointments.create"
  | "appointments.update"
  | "appointments.cancel"
  | "billing.view"
  | "billing.create_invoice"
  | "billing.receive_payment"
  | "billing.verify_payment"
  | "billing.refund"
  | "lab.view"
  | "lab.enter_results"
  | "lab.verify_results"
  | "pharmacy.view"
  | "pharmacy.dispense"
  | "pharmacy.manage_stock"
  | "users.manage"
  | "settings.manage"
  | "reports.view"
  | "finance.view"
  | "finance.manage_expenses";

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "checked_in"
  | "waiting"
  | "in_consultation"
  | "completed"
  | "cancelled"
  | "no_show";

export type QueueStatus =
  | "waiting"
  | "called"
  | "in_consultation"
  | "completed"
  | "skipped"
  | "no_show"
  | "re_queued";

export type EncounterStatus =
  | "in_progress"
  | "completed"
  | "cancelled";

export type PrescriptionStatus =
  | "active"
  | "dispensed"
  | "cancelled";

export type LabOrderStatus =
  | "ordered"
  | "paid"
  | "collected"
  | "processing"
  | "verified"
  | "released";

export type InvoiceStatus =
  | "draft"
  | "issued"
  | "partial"
  | "paid"
  | "overdue"
  | "cancelled";

export type PaymentStatus =
  | "completed"
  | "pending_proof"
  | "proof_uploaded"
  | "pending_verification"
  | "verified"
  | "rejected";

export type StockMovementType =
  | "purchase"
  | "dispensed"
  | "adjustment"
  | "return"
  | "expired"
  | "damaged";

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  permission?: Permission;
  children?: NavItem[];
}

export const CLINIC_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { label: "Patients", href: "/patients", icon: "users", permission: "patients.view" },
  { label: "Appointments", href: "/appointments", icon: "calendar", permission: "appointments.view" },
  { label: "Queue", href: "/queue", icon: "list-ordered" },
  { label: "Doctor", href: "/doctor", icon: "stethoscope" },
  { label: "Lab", href: "/lab", icon: "flask-conical", permission: "lab.view" },
  { label: "Pharmacy", href: "/pharmacy", icon: "pill", permission: "pharmacy.view" },
  { label: "Billing", href: "/billing", icon: "receipt", permission: "billing.view" },
  { label: "Finance", href: "/finance", icon: "wallet", permission: "finance.view" },
  { label: "Reports", href: "/reports", icon: "bar-chart-3", permission: "reports.view" },
  { label: "Settings", href: "/settings", icon: "settings", permission: "settings.manage" },
];
