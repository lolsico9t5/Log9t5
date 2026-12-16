import Link from "next/link";
import { PasswordForm } from "@/components/password-form";
export default function Page(){return <main className="entryPage"><section className="entrySheet"><h1>Verify your email</h1><p>Choose a password for your Log95 account.</p><PasswordForm mode="verify"/><p><Link href="/login">Back to login</Link></p></section></main>;}
