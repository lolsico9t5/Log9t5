import Link from "next/link";
import { Wordmark } from "@/components/identity";
export const metadata = { title: "Create account · Log95" };
export default function Register() {
  return <main className="entryPage"><section className="entrySheet"><Wordmark /><h1>Create your Log95 account</h1><p>Email and password registration is being prepared. Existing members can open their journal below.</p><Link href="/login">Log in</Link><Link href="/">Explore Log95</Link></section></main>;
}
