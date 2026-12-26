import Link from "next/link";
export const metadata = { title: "Privacy · Log95" };
export default function Privacy() {
  return <main className="entryPage"><article className="entrySheet"><h1>Your journal and privacy</h1>
    <p>Log95 uses your email to manage your account. Google sign-in uses your Google account identifier to find your journal. Your name, email and available profile picture appear in your private profile.</p>
    <p>Your entries travel over HTTPS. The Log95 server encrypts them for storage and can decrypt them when you open your account. Your previous passphrase-protected journal stays encrypted during migration.</p>
    <p>Readable exports include private entries. Keep them somewhere safe. Food photos are processed on your device unless you choose the optional cloud analyzer, which sends the photo to OpenAI.</p>
    <a href="mailto:log95.support@gmail.com">Contact Log95 support</a><Link href="/">Return to Log95</Link>
  </article></main>;
}
