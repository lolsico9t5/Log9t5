import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { getAccount, accountOrigin } from "@/lib/account";
export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in · Log95" };
export default async function Login({searchParams}) {
  if (await getAccount()) redirect("/");
  return <main className="entryPage"><section className="entrySheet">
    <Wordmark /><h1>Your daily journal</h1><p>Plan your tasks, log a meal and see how your week is going.</p>
    {(await searchParams)?.error && <p role="alert">Sign-in was interrupted. Please try again.</p>}
    {accountOrigin() ? <LoginAction /> : <p>Sign-in is temporarily unavailable.</p>}
    <footer><Link href="/privacy">Privacy</Link> · <a href="mailto:log95.support@gmail.com">Contact support</a></footer>
  </section></main>;
}
