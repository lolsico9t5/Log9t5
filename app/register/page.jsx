import Link from "next/link";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { accountOrigin } from "@/lib/account";
export const metadata = { title: "Create account · Log95" };
export const dynamic="force-dynamic";
const messages = {
  AlreadyRegistered: "This Google account is already used for a Log95 account. Please log in instead.",
  OlderJournal: "This email has an older Log95 journal that could not be moved automatically. Your journal data has not been changed. Please contact support.",
  Failed: "Could not create your account. Please try again.",
};
export default async function Register({ searchParams }) {
  const params = await searchParams;
  const problem = params?.error ? Object.hasOwn(messages, params.error) ? messages[params.error] : messages.Failed : null;
  return <main className="entryPage"><section className="entrySheet"><Wordmark/><h1>Create your Log95 account</h1>{problem && <p role="alert">{problem}</p>}<p>Choose an existing Google account or add another account. Google will securely verify your identity. A Google account already registered with Log95 cannot create a second account.</p>{accountOrigin() ? <LoginAction mode="register"/> : <p>Google sign-in is temporarily unavailable. Please try again later.</p>}<p>Already registered? <Link href="/login">Log in instead</Link></p><footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer></section></main>;
}
