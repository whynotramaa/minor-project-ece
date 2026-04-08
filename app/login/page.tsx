import { redirectAuthenticatedUserToRoleHome } from "@/lib/session-guard";
import { LoginForm } from "@/app/login/login-form";

export default async function LoginPage() {
  await redirectAuthenticatedUserToRoleHome();
  return <LoginForm />;
}
