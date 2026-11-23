import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { publicRedirectUrl } from "@/lib/utils";

export async function POST(req: NextRequest) {
  await clearSessionCookie();
  return NextResponse.redirect(publicRedirectUrl(req, "/account"), { status: 303 });
}
