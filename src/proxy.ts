import { fetchAuthSession } from "aws-amplify/auth/server";
import { NextResponse, type NextRequest } from "next/server";
import { runWithAmplifyServerContext } from "@/lib/amplify-server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith("/admin");
  const isPerfilRoute = pathname.startsWith("/perfil");
  const response = NextResponse.next();

  const session = await runWithAmplifyServerContext({
    nextServerContext: { request, response },
    operation: (contextSpec) => fetchAuthSession(contextSpec),
  }).catch(() => null);

  const authenticated = Boolean(session?.tokens?.accessToken && session?.tokens?.idToken);
  if ((isAdminRoute || isPerfilRoute) && !authenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute) {
    const groups = session?.tokens?.accessToken?.payload["cognito:groups"];
    if (!Array.isArray(groups) || !groups.includes("ADMINS")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/perfil/:path*"],
};
