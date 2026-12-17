import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { PasswordForm } from "@/components/password-form";
import { getAccount, accountOrigin } from "@/lib/account";
export const dynamic="force-dynamic";
export default async function Login() {
  if(await getAccount()) redirect("/");
  return <main className="entryPage"><div className="entryBrand"><Wordmark/></div><section className="entrySheet"><h1>Log in to Log95</h1>{accountOrigin() && <><LoginAction/><p>Or use your email and Log95 password</p></>}<PasswordForm mode="login"/><p><Link href="/forgot-password">Forgot password?</Link> · <Link href="/register">Create account</Link></p><footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer></section></main>;
}
