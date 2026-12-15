import Link from "next/link";
import { Wordmark, ThemeSwitch } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { getAccount, accountOrigin } from "@/lib/account";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account · Log95" };

export default async function Login({ searchParams }) {
  const user = await getAccount();
  const error = (await searchParams)?.error;
  return (
    <div className="frontDoor">
      <header className="masthead"><Wordmark home /><ThemeSwitch /></header>
      <main className="accountPage">
        <section className="accountSheet">
          <h1>{user ? "Your account" : "Sign in to Log95"}</h1>
          <p>{user ? user.email : "Use your account to open your journal on another device."}</p>
          {error && <p role="alert">Sign-in did not finish. Please try again.</p>}
          {user && <Link className="solidLink" href="/#Today">Open my journal</Link>}
          {accountOrigin() ? <LoginAction signedIn={!!user} /> :
            <p>Account sign-in is currently unavailable. You can keep a journal on this device.</p>}
          {!user && <Link className="underLink" href="/#Today">Use this device journal</Link>}
        </section>
      </main>
    </div>
  );
}
