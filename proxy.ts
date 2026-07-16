import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Proteção por senha (HTTP Basic Auth) pro app publicado na Vercel.
 * Defina APP_PASSWORD nas variáveis de ambiente; sem ela, o app fica aberto
 * (útil pra rodar local). O navegador pede a senha uma vez e memoriza.
 */
export function proxy(request: NextRequest) {
  const senha = process.env.APP_PASSWORD;
  if (!senha) return NextResponse.next();

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    const decodificado = Buffer.from(auth.slice(6), "base64").toString("utf8");
    const informada = decodificado.slice(decodificado.indexOf(":") + 1);
    if (informada === senha) return NextResponse.next();
  }

  return new NextResponse("Autenticação necessária", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Treino", charset="UTF-8"' },
  });
}

export const config = {
  // tudo, menos assets estáticos
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
};
