import Link from "next/link";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { accountOrigin } from "@/lib/account";
export const dynamic="force-dynamic";
export default async function Register({ searchParams }) {
  const params = await searchParams;
  const denied = params?.error === "AccessDenied";
  return <main className="entryPage"><section className="entrySheet"><Wordmark/><h1>Create your Log95 account</h1>{denied && <p role="alert">This Google account is already registered. Please log in instead.</p>}<p>Choose an existing Google account or add another account. Google will securely verify your identity. A Google account already registered with Log95 cannot create a second account.</p>{accountOrigin() ? <LoginAction mode="register"/> : <p>Google sign-in is temporarily unavailable. Please try again later.</p>}<p>Already registered? <Link href="/login">Log in instead</Link></p><footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer></section></main>;
}
