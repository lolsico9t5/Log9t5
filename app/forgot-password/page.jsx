import Link from "next/link";
import { PasswordForm } from "@/components/password-form";
export const metadata = { title: "Reset your password · Log95" };
export default function Page(){return <main className="entryPage"><section className="entrySheet"><h1>Reset your password</h1><p>Enter your email and we’ll send a reset link.</p><PasswordForm mode="reset"/><p><Link href="/login">Back to login</Link></p></section></main>;}
