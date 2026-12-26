import Link from "next/link";
import { PasswordForm } from "@/components/password-form";
export const metadata = { title: "Choose a new password · Log95" };
export default function Page(){return <main className="entryPage"><section className="entrySheet"><h1>Choose a new password</h1><p>Enter a new password for your Log95 account.</p><PasswordForm mode="set-password"/><p><Link href="/login">Back to login</Link></p></section></main>;}
