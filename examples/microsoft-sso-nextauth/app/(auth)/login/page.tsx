import { signIn } from '@/app/lib/auth'

// Mensagens exibidas conforme ?reason= (retornado pelo callback signIn) ou ?error= (Auth.js).
function mensagem(reason?: string, error?: string): string | null {
  if (reason === 'pending')
    return 'Cadastro recebido. Aguardando aprovação do administrador.'
  if (reason === 'disabled')
    return 'Sua conta foi desativada. Entre em contato com o administrador.'
  if (reason === 'domain') {
    const dominio = process.env.ALLOWED_EMAIL_DOMAIN ?? 'corporativo'
    return `Use seu e-mail corporativo @${dominio} para acessar.`
  }
  if (error) return 'Não foi possível autenticar. Tente novamente.'
  return null
}

function MicrosoftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  )
}

// Em Next.js 15/16, searchParams é assíncrono (Promise).
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; error?: string }>
}) {
  const { reason, error } = await searchParams
  const aviso = mensagem(reason, error)

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 rounded-xl border p-8 shadow-sm">
        <h1 className="text-center text-xl font-semibold">Acessar</h1>

        {aviso && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {aviso}
          </p>
        )}

        <form
          action={async () => {
            'use server'
            await signIn('microsoft-entra-id')
          }}
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0078d4] px-4 py-2 font-medium text-white hover:bg-[#106ebe]"
          >
            <MicrosoftIcon />
            Entrar com conta Microsoft
          </button>
        </form>
      </div>
    </main>
  )
}
