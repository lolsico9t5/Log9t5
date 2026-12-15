import { Auth } from "@auth/core";
import { accountConfig, accountOrigin } from "@/lib/account";

export const dynamic = "force-dynamic";

async function handle(request) {
  const origin = accountOrigin();
  if (!origin) return new Response("Account sign-in is unavailable.", { status: 503 });
  if (new URL(request.url).origin !== origin) return new Response(null, { status: 403 });
  return Auth(request, accountConfig());
}

export { handle as GET, handle as POST };
