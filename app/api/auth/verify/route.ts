import { NextResponse, type NextRequest } from "next/server";
import { consumeMagicLoginToken, setSessionCookie } from "@/lib/auth";
import { publicRedirectUrl } from "@/lib/utils";
import { syncUserWooOrders } from "@/lib/woocommerce";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const result = token ? await consumeMagicLoginToken(token) : null;

  if (!result) {
    return NextResponse.redirect(publicRedirectUrl(req, "/account?error=expired-link"));
  }

  await setSessionCookie({
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
  });

  // Link WooCommerce customer & sync past orders on login
  await syncUserWooOrders(result.user).catch(() => {});

  const target = result.redirectTo.startsWith("/") ? result.redirectTo : "/account";
  return NextResponse.redirect(publicRedirectUrl(req, target));
}
