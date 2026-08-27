const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: "Amena Medical Center",
      slug: "amena",
      subdomain: "amena",
      currency: "ETB",
      timezone: "Africa/Addis_Ababa",
      phone: "+251911234567",
      email: "info@amenamedical.com",
      address: "Bole Road, Addis Ababa",
      hasPharmacy: true,
      hasLab: true,
      plan: "pro",
    },
  });
  console.log("Created tenant:", tenant.name);

  // Create admin user
  const adminPasswordHash = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "admin@amena.com",
      passwordHash: adminPasswordHash,
      firstName: "Dr. Sarah",
      lastName: "Bekele",
      phone: "+251911234568",
      role: "clinic_admin",
    },
  });
  console.log("Created admin:", admin.email);

  // Create doctor
  const doctorPasswordHash = await bcrypt.hash("doctor123", 12);
  const doctor = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "doctor@amena.com",
      passwordHash: doctorPasswordHash,
      firstName: "Dr. Abebe",
      lastName: "Tamiru",
      phone: "+251911234569",
      role: "doctor",
    },
  });
  console.log("Created doctor:", doctor.email);

  // Create nurse
  const nursePasswordHash = await bcrypt.hash("nurse123", 12);
  const nurse = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "nurse@amena.com",
      passwordHash: nursePasswordHash,
      firstName: "Hiwot",
      lastName: "Girma",
      phone: "+251911234570",
      role: "nurse",
    },
  });
  console.log("Created nurse:", nurse.email);

  // Create receptionist
  const receptionistPasswordHash = await bcrypt.hash("reception123", 12);
  const receptionist = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "reception@amena.com",
      passwordHash: receptionistPasswordHash,
      firstName: "Meron",
      lastName: "Alemayehu",
      phone: "+251911234571",
      role: "receptionist",
    },
  });
  console.log("Created receptionist:", receptionist.email);

  // Create pharmacist
  const pharmacistPasswordHash = await bcrypt.hash("pharm123", 12);
  const pharmacist = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "pharmacist@amena.com",
      passwordHash: pharmacistPasswordHash,
      firstName: "Daniel",
      lastName: "Worku",
      phone: "+251911234572",
      role: "pharmacist",
    },
  });
  console.log("Created pharmacist:", pharmacist.email);

  // Create lab technician
  const labTechPasswordHash = await bcrypt.hash("lab123", 12);
  const labTech = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      email: "labtech@amena.com",
      passwordHash: labTechPasswordHash,
      firstName: "Fatima",
      lastName: "Hassan",
      phone: "+251911234573",
      role: "lab_technician",
    },
  });
  console.log("Created lab technician:", labTech.email);

  // Create departments
  const departments = await Promise.all([
    prisma.department.create({ data: { tenantId: tenant.id, name: "General Medicine", code: "GM", sortOrder: 1 } }),
    prisma.department.create({ data: { tenantId: tenant.id, name: "Pediatrics", code: "PED", sortOrder: 2 } }),
    prisma.department.create({ data: { tenantId: tenant.id, name: "Laboratory", code: "LAB", sortOrder: 3 } }),
    prisma.department.create({ data: { tenantId: tenant.id, name: "Pharmacy", code: "PHR", sortOrder: 4 } }),
    prisma.department.create({ data: { tenantId: tenant.id, name: "Radiology", code: "RAD", sortOrder: 5 } }),
  ]);
  console.log("Created", departments.length, "departments");

  // Create rooms
  const rooms = await Promise.all([
    prisma.room.create({ data: { tenantId: tenant.id, departmentId: departments[0].id, name: "Consultation Room 1", code: "CR-01" } }),
    prisma.room.create({ data: { tenantId: tenant.id, departmentId: departments[0].id, name: "Consultation Room 2", code: "CR-02" } }),
    prisma.room.create({ data: { tenantId: tenant.id, departmentId: departments[1].id, name: "Pediatric Room", code: "PED-01" } }),
  ]);
  console.log("Created", rooms.length, "rooms");

  // Create services
  const services = await Promise.all([
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[0].id, name: "General Consultation", code: "CONSULT", price: 500 } }),
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[0].id, name: "Follow-up Visit", code: "FOLLOWUP", price: 300 } }),
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[1].id, name: "Pediatric Consultation", code: "PED-CONSULT", price: 600 } }),
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[2].id, name: "CBC Test", code: "CBC", price: 250 } }),
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[2].id, name: "Blood Glucose", code: "GLUC", price: 150 } }),
    prisma.service.create({ data: { tenantId: tenant.id, departmentId: departments[2].id, name: "Urinalysis", code: "URINAL", price: 200 } }),
  ]);
  console.log("Created", services.length, "services");

  // Create roles
  const roles = await Promise.all([
    prisma.role.create({ data: { tenantId: tenant.id, name: "Clinic Admin", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Doctor", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Nurse", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Receptionist", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Cashier", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Lab Technician", isSystem: true } }),
    prisma.role.create({ data: { tenantId: tenant.id, name: "Pharmacist", isSystem: true } }),
  ]);
  console.log("Created", roles.length, "roles");

  // Create patients
  const patients = await Promise.all([
    prisma.patient.create({
      data: {
        tenantId: tenant.id,
        mrn: "AMEN-0001",
        firstName: "Abebe",
        lastName: "Kebede",
        gender: "male",
        age: 45,
        phone: "+251911111111",
        address: "Bole, Addis Ababa",
        emergencyContact: "Tigist Kebede",
        emergencyPhone: "+251911111112",
        createdBy: admin.id,
      },
    }),
    prisma.patient.create({
      data: {
        tenantId: tenant.id,
        mrn: "AMEN-0002",
        firstName: "Fatima",
        lastName: "Hassan",
        gender: "female",
        age: 32,
        phone: "+251922222222",
        address: "Merkato, Addis Ababa",
        insuranceProvider: "Nyala Insurance",
        insurancePolicyNo: "NYL-2024-001",
        createdBy: admin.id,
      },
    }),
    prisma.patient.create({
      data: {
        tenantId: tenant.id,
        mrn: "AMEN-0003",
        firstName: "Dawit",
        lastName: "Tesfaye",
        gender: "male",
        age: 28,
        phone: "+251933333333",
        address: "Piassa, Addis Ababa",
        createdBy: admin.id,
      },
    }),
    prisma.patient.create({
      data: {
        tenantId: tenant.id,
        mrn: "AMEN-0004",
        firstName: "Hana",
        lastName: "Mulugeta",
        gender: "female",
        age: 55,
        phone: "+251944444444",
        address: "Kazanchis, Addis Ababa",
        insuranceProvider: "Awash Insurance",
        insurancePolicyNo: "AWA-2024-045",
        createdBy: admin.id,
      },
    }),
    prisma.patient.create({
      data: {
        tenantId: tenant.id,
        mrn: "AMEN-0005",
        firstName: "Yonas",
        lastName: "Alemayehu",
        gender: "male",
        age: 38,
        phone: "+251955555555",
        address: "Arat Kilo, Addis Ababa",
        createdBy: admin.id,
      },
    }),
  ]);
  console.log("Created", patients.length, "patients");

  // Create medications
  const medications = await Promise.all([
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Amoxicillin", genericName: "Amoxicillin", category: "medication", form: "capsule", strength: "500mg", unit: "pcs", reorderLevel: 100 } }),
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Paracetamol", genericName: "Acetaminophen", category: "medication", form: "tablet", strength: "500mg", unit: "pcs", reorderLevel: 200 } }),
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Metformin", genericName: "Metformin HCl", category: "medication", form: "tablet", strength: "500mg", unit: "pcs", reorderLevel: 150 } }),
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Amlodipine", genericName: "Amlodipine Besylate", category: "medication", form: "tablet", strength: "5mg", unit: "pcs", reorderLevel: 100 } }),
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Cetirizine", genericName: "Cetirizine HCl", category: "medication", form: "tablet", strength: "10mg", unit: "pcs", reorderLevel: 80 } }),
    prisma.medication.create({ data: { tenantId: tenant.id, name: "Omeprazole", genericName: "Omeprazole", category: "medication", form: "capsule", strength: "20mg", unit: "pcs", reorderLevel: 100 } }),
  ]);
  console.log("Created", medications.length, "medications");

  // Create stock items for medications
  for (const med of medications) {
    await prisma.stockItem.create({
      data: {
        tenantId: tenant.id,
        medicationId: med.id,
        batchNumber: `BATCH-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        quantity: Math.floor(Math.random() * 500) + 100,
        unitPrice: Math.floor(Math.random() * 50) + 5,
        salePrice: Math.floor(Math.random() * 80) + 10,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log("Created stock items for medications");

  // Create lab tests
  const labTests = await Promise.all([
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "Complete Blood Count", code: "CBC", category: "Hematology", sampleType: "Blood", unit: "x10^9/L", referenceRange: "4.0-11.0", price: 250 } }),
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "Blood Glucose (Fasting)", code: "GLUC-F", category: "Chemistry", sampleType: "Blood", unit: "mg/dL", referenceRange: "70-100", price: 150 } }),
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "HbA1c", code: "HBA1C", category: "Chemistry", sampleType: "Blood", unit: "%", referenceRange: "4.0-5.6", price: 400 } }),
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "Urinalysis", code: "URINAL", category: "Urinalysis", sampleType: "Urine", unit: "-", referenceRange: "Normal", price: 200 } }),
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "Lipid Profile", code: "LIPID", category: "Chemistry", sampleType: "Blood", unit: "mg/dL", referenceRange: "Various", price: 350 } }),
    prisma.labTest.create({ data: { tenantId: tenant.id, name: "Thyroid Function (TSH)", code: "TSH", category: "Endocrinology", sampleType: "Blood", unit: "mIU/L", referenceRange: "0.4-4.0", price: 500 } }),
  ]);
  console.log("Created", labTests.length, "lab tests");

  // Create some appointments
  const now = new Date();
  const appointments = await Promise.all([
    prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[0].id,
        doctorId: doctor.id,
        appointmentDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        duration: 30,
        status: "completed",
        type: "consultation",
      },
    }),
    prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[1].id,
        doctorId: doctor.id,
        appointmentDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 30),
        duration: 30,
        status: "completed",
        type: "consultation",
      },
    }),
    prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[2].id,
        doctorId: doctor.id,
        appointmentDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
        duration: 30,
        status: "scheduled",
        type: "follow-up",
      },
    }),
  ]);
  console.log("Created", appointments.length, "appointments");

  // Create queue entries
  const queueEntries = await Promise.all([
    prisma.queueEntry.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[0].id,
        appointmentId: appointments[0].id,
        position: 1,
        tokenNumber: "T001",
        status: "completed",
        priority: "normal",
        checkedInAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 45),
        completedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 25),
      },
    }),
    prisma.queueEntry.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[1].id,
        appointmentId: appointments[1].id,
        position: 2,
        tokenNumber: "T002",
        status: "completed",
        priority: "normal",
        checkedInAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        completedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 55),
      },
    }),
    prisma.queueEntry.create({
      data: {
        tenantId: tenant.id,
        patientId: patients[2].id,
        appointmentId: appointments[2].id,
        position: 3,
        tokenNumber: "T003",
        status: "waiting",
        priority: "normal",
        checkedInAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 30),
      },
    }),
  ]);
  console.log("Created", queueEntries.length, "queue entries");

  // Create encounters for completed appointments
  const encounter1 = await prisma.encounter.create({
    data: {
      tenantId: tenant.id,
      patientId: patients[0].id,
      doctorId: doctor.id,
      appointmentId: appointments[0].id,
      chiefComplaint: "Persistent headache for 3 days",
      vitals: JSON.stringify({ temperature: 36.8, bloodPressure: "130/85", heartRate: 78, weight: 75 }),
      subjective: "Patient reports throbbing headache, worse in the morning. No fever. No nausea.",
      objective: "BP 130/85. Neurological exam normal. No meningeal signs.",
      assessment: "Tension-type headache",
      plan: "1. Paracetamol 500mg TDS for 5 days\n2. Rest\n3. Follow up if no improvement",
      diagnosis: "Tension-type headache",
      status: "completed",
    },
  });

  const encounter2 = await prisma.encounter.create({
    data: {
      tenantId: tenant.id,
      patientId: patients[1].id,
      doctorId: doctor.id,
      appointmentId: appointments[1].id,
      chiefComplaint: "Routine diabetes follow-up",
      vitals: JSON.stringify({ temperature: 36.6, bloodPressure: "125/80", heartRate: 72, weight: 68 }),
      subjective: "Patient feels well. No hypoglycemic episodes. Taking Metformin regularly.",
      objective: "General appearance good. No diabetic complications on exam.",
      assessment: "Type 2 Diabetes Mellitus - well controlled",
      plan: "1. Continue Metformin 500mg BD\n2. HbA1c check\n3. Follow up in 3 months",
      diagnosis: "Type 2 Diabetes Mellitus",
      status: "completed",
    },
  });
  console.log("Created 2 encounters");

  // Create prescriptions
  const prescription1 = await prisma.prescription.create({
    data: {
      tenantId: tenant.id,
      encounterId: encounter1.id,
      patientId: patients[0].id,
      doctorId: doctor.id,
      status: "dispensed",
      notes: "Take after food",
      dispensedAt: new Date(),
      items: {
        create: [
          { medicationName: "Paracetamol", strength: "500mg", dose: "1 tablet", frequency: "TDS", duration: "5 days", instructions: "Take after food", quantity: 15 },
        ],
      },
    },
  });

  const prescription2 = await prisma.prescription.create({
    data: {
      tenantId: tenant.id,
      encounterId: encounter2.id,
      patientId: patients[1].id,
      doctorId: doctor.id,
      status: "active",
      notes: "Continue current medication",
      items: {
        create: [
          { medicationName: "Metformin", strength: "500mg", dose: "1 tablet", frequency: "BD", duration: "3 months", instructions: "Take with meals", quantity: 180 },
        ],
      },
    },
  });
  console.log("Created 2 prescriptions");

  // Create lab orders
  const labOrder1 = await prisma.labOrder.create({
    data: {
      tenantId: tenant.id,
      encounterId: encounter2.id,
      patientId: patients[1].id,
      doctorId: doctor.id,
      labTestId: labTests[2].id, // HbA1c
      status: "ordered",
      priority: "routine",
      clinicalInfo: "Diabetes follow-up",
    },
  });
  console.log("Created 1 lab order");

  // Create invoices
  const invoice1 = await prisma.invoice.create({
    data: {
      tenantId: tenant.id,
      patientId: patients[0].id,
      invoiceNumber: "AMEN-INV-00001",
      status: "paid",
      subtotal: 500,
      taxAmount: 0,
      discount: 0,
      total: 500,
      paidAmount: 500,
      dueAmount: 0,
      items: {
        create: [{ description: "General Consultation", quantity: 1, unitPrice: 500, total: 500 }],
      },
    },
  });

  const invoice2 = await prisma.invoice.create({
    data: {
      tenantId: tenant.id,
      patientId: patients[1].id,
      invoiceNumber: "AMEN-INV-00002",
      status: "issued",
      subtotal: 900,
      taxAmount: 0,
      discount: 0,
      total: 900,
      paidAmount: 0,
      dueAmount: 900,
      items: {
        create: [
          { description: "General Consultation", quantity: 1, unitPrice: 500, total: 500 },
          { description: "HbA1c Test", quantity: 1, unitPrice: 400, total: 400 },
        ],
      },
    },
  });
  console.log("Created 2 invoices");

  // Create payment for invoice1
  await prisma.payment.create({
    data: {
      tenantId: tenant.id,
      invoiceId: invoice1.id,
      amount: 500,
      method: "cash",
      status: "completed",
      createdBy: admin.id,
    },
  });
  console.log("Created 1 payment");

  console.log("\n=== Seed complete ===");
  console.log("Login credentials:");
  console.log("  Admin:       admin@amena.com / admin123");
  console.log("  Doctor:      doctor@amena.com / doctor123");
  console.log("  Nurse:       nurse@amena.com / nurse123");
  console.log("  Receptionist: reception@amena.com / reception123");
  console.log("  Pharmacist:  pharmacist@amena.com / pharm123");
  console.log("  Lab Tech:    labtech@amena.com / lab123");
  console.log("\nTenant subdomain: amena");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
