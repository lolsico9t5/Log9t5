import Link from "next/link";
import { Wordmark } from "@/components/identity";
import { PasswordForm } from "@/components/password-form";
export default function Register() {
  return <main className="entryPage"><section className="entrySheet"><Wordmark/><h1>Create your account</h1><p>Enter your email and we’ll send you a link to choose your Log95 password.</p><PasswordForm mode="register"/><p>Already have an account? <Link href="/login">Log in</Link></p></section></main>;
}
