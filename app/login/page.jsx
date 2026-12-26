import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { getAccount, accountOrigin } from "@/lib/account";
export const metadata = { title: "Log in · Log95" };
export const dynamic="force-dynamic";
export default async function Login({ searchParams }) {
  if(await getAccount()) redirect("/");
  const params = await searchParams;
  const denied = params?.error === "AccessDenied";
  return <main className="entryPage"><div className="entryBrand"><Wordmark/></div><section className="entrySheet"><h1>Log in to Log95</h1>{denied && <p role="alert">This Google account is not registered with Log95 yet. Please create an account first.</p>}{accountOrigin() ? <><p>Choose the Google account you previously registered with. Use the same account on every device to access your journal.</p><LoginAction mode="login"/><p>New to Log95? <Link href="/register">Create an account</Link></p></> : <p>Google sign-in is temporarily unavailable. Please try again later.</p>}<footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer></section></main>;
}
