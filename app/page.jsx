import { PublicHome } from "@/components/public-home";
import { getAccount } from "@/lib/account";
import JournalApp from "@/components/journal-app";

export const dynamic = "force-dynamic";
export default async function Home() {
  const user = await getAccount();
  if (!user) return <PublicHome />;
  return <JournalApp key={user.userId} user={user} />;
}
