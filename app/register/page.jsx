import Link from "next/link";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { accountOrigin } from "@/lib/account";
export const dynamic="force-dynamic";
export default function Register() {
  return <main className="entryPage"><section className="entrySheet"><Wordmark/><h1>Create your Log95 account</h1><p>Verify your identity securely with Google. Your journal will sync whenever you sign in with this same Google account on another device.</p>{accountOrigin() ? <LoginAction/> : <p>Google sign-in is temporarily unavailable. Please try again later.</p>}<p>Already have an account? <Link href="/login">Log in with Google</Link></p><footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer></section></main>;
}
