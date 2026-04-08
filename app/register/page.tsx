import { redirectAuthenticatedUserToRoleHome } from "@/lib/session-guard";
import { RegisterForm } from "@/app/register/register-form";

export default async function RegisterPage() {
  await redirectAuthenticatedUserToRoleHome();
  return <RegisterForm />;
}
