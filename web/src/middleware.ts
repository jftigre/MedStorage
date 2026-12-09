import { NextResponse, type NextRequest } from "next/server";
import { resolverRedirecionamentoRota } from "@/lib/rotas";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { response, user } = await updateSession(request);
  const destino = resolverRedirecionamentoRota(
    request.nextUrl.pathname,
    Boolean(user)
  );

  if (!destino) {
    return response;
  }

  const redirectResponse = NextResponse.redirect(new URL(destino, request.url));
  for (const cookie of response.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }

  return redirectResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
