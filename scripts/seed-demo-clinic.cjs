const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const prisma = new PrismaClient();

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

async function generateMRN(tenantId, slug) {
  const count = await prisma.patient.count({
    where: { tenantId },
  });
  const number = (count + 1).toString().padStart(4, "0");
  return `${slug.toUpperCase()}-${number}`;
}

async function main() {
  const clinicName = "Amen General Clinic";
  const slug = slugify(clinicName);

  console.log(`Checking if demo clinic '${clinicName}' already exists...`);

  const existingTenant = await prisma.tenant.findUnique({
    where: { slug },
  });

  if (existingTenant) {
    console.log("Demo clinic already exists.");
    return;
  }

  console.log("Creating demo clinic...");

  const passwordHash = await bcrypt.hash("amen123456", 12);
  const docPasswordHash = await bcrypt.hash("doctor1234", 12);

  const result = await prisma.$transaction(async (tx) => {
    // 1. Create Tenant
    const tenant = await tx.tenant.create({
      data: {
        name: clinicName,
        slug,
        subdomain: slug,
      },
    });

    // 2. Create Admin User
    const adminUser = await tx.user.create({
      data: {
        tenantId: tenant.id,
        email: "admin@amen.com",
        passwordHash,
        firstName: "Clinic",
        lastName: "Admin",
        role: "clinic_admin",
      },
    });

    const adminRole = await tx.role.create({
      data: {
        tenantId: tenant.id,
        name: "Clinic Admin",
        description: "Full clinic administrator",
        isSystem: true,
      },
    });

    await tx.userRole.create({
      data: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    });

    // 3. Create Departments
    const departmentsData = [
      { name: "Reception", code: "REC" },
      { name: "General Medicine", code: "GM" },
      { name: "Laboratory", code: "LAB" },
      { name: "Pharmacy", code: "PHARM" },
    ];
    
    const departments = [];
    for (const dept of departmentsData) {
      const d = await tx.department.create({
        data: {
          tenantId: tenant.id,
          name: dept.name,
          code: dept.code,
        },
      });
      departments.push(d);
    }

    const gmDept = departments.find(d => d.code === "GM");

    // 4. Create Doctor
    const doctorUser = await tx.user.create({
      data: {
        tenantId: tenant.id,
        email: "dr.smith@amen.com",
        passwordHash: docPasswordHash,
        firstName: "Sarah",
        lastName: "Smith",
        role: "doctor",
      },
    });

    const docRole = await tx.role.create({
      data: {
        tenantId: tenant.id,
        name: "Doctor",
        description: "Medical Practitioner",
        isSystem: true,
      },
    });

    await tx.userRole.create({
      data: {
        userId: doctorUser.id,
        roleId: docRole.id,
      },
    });

    // 5. Create Patients
    const patients = [];
    const patientData = [
      { first: "Abebe", last: "Kebede", phone: "+251911223344", gender: "male", age: 45 },
      { first: "Hana", last: "Tadesse", phone: "+251911556677", gender: "female", age: 28 },
      { first: "Dawit", last: "Mekonnen", phone: "+251911889900", gender: "male", age: 34 },
    ];

    for (let i = 0; i < patientData.length; i++) {
      const p = patientData[i];
      const mrn = `${slug.toUpperCase()}-${(i + 1).toString().padStart(4, "0")}`;
      const patient = await tx.patient.create({
        data: {
          tenantId: tenant.id,
          mrn,
          firstName: p.first,
          lastName: p.last,
          phone: p.phone,
          gender: p.gender,
          age: p.age,
        },
      });
      patients.push(patient);
    }

    // 6. Create Appointments for Today
    const today = new Date();
    today.setHours(9, 0, 0, 0);

    for (let i = 0; i < patients.length; i++) {
      const aptDate = new Date(today);
      aptDate.setHours(9 + i);
      
      await tx.appointment.create({
        data: {
          tenantId: tenant.id,
          patientId: patients[i].id,
          doctorId: doctorUser.id,
          departmentId: gmDept.id,
          appointmentDate: aptDate,
          status: i === 0 ? "completed" : "scheduled",
          duration: 30,
        },
      });
    }

    // 7. Inventory Items (Medications)
    const meds = [
      { name: "Amoxicillin", strength: "500mg", form: "Capsule", type: "Antibiotic", price: 150 },
      { name: "Paracetamol", strength: "500mg", form: "Tablet", type: "Painkiller", price: 50 },
      { name: "Omeprazole", strength: "20mg", form: "Capsule", type: "Antacid", price: 200 },
    ];

    for (const med of meds) {
      await tx.medication.create({
        data: {
          tenantId: tenant.id,
          name: med.name,
          genericName: med.name,
          strength: med.strength,
          form: med.form,
          category: med.type,
          unit: "box",
        },
      });
    }

    return { tenant, adminUser, doctorUser };
  });

  console.log("✅ Demo Clinic created successfully!");
  console.log("---");
  console.log(`Clinic Name: ${clinicName}`);
  console.log(`Subdomain:   ${slug}`);
  console.log("---");
  console.log("Admin Login:");
  console.log(`Email:       admin@amen.com`);
  console.log(`Password:    amen123456`);
  console.log("---");
  console.log("Doctor Login:");
  console.log(`Email:       dr.smith@amen.com`);
  console.log(`Password:    doctor1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
