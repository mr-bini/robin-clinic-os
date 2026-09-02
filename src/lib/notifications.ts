export async function sendClinicInviteEmail({
  email,
  firstName,
  clinicName,
  subdomain,
  tempPassword,
}: {
  email: string;
  firstName: string;
  clinicName: string;
  subdomain: string;
  tempPassword: string;
}) {
  const loginUrl = `http://${subdomain}.localhost:3000/auth/login`;

  // For Local Development MVP: Output the formatted email to the console.
  // TODO: Replace this block with actual Resend / SMTP API calls for production.
  console.log("=========================================");
  console.log(`[EMAIL DISPATCHED] To: ${email}`);
  console.log(`Subject: Welcome to Robin Clinic OS - ${clinicName}`);
  console.log("-----------------------------------------");
  console.log(`Hi ${firstName},`);
  console.log(`\nYour clinic "${clinicName}" has been successfully provisioned.`);
  console.log(`\nYou can log into your administrative dashboard using the following credentials:`);
  console.log(`URL: ${loginUrl}`);
  console.log(`Email: ${email}`);
  console.log(`Temporary Password: ${tempPassword}`);
  console.log(`\nPlease change your password immediately upon logging in.`);
  console.log(`\nBest regards,\nThe Robin Clinic OS Team`);
  console.log("=========================================\n");
}
