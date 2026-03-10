import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/actions/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pet Hotel",
  description: "Encontre o lugar ideal para o seu pet.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Very basic MVP logic to route to dashboard based on metadata
  // In a real app we would check relations or more robust claims
  const isHost = user?.user_metadata?.is_host === true;

  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning className={`${inter.className} min-h-screen bg-neutral-50 flex flex-col`}>
        <header className="sticky top-0 z-50 w-full border-b bg-white">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Link href="/" className="font-bold text-xl text-primary flex items-center gap-2">
              🐾 MyCarePet
            </Link>
            <nav className="flex items-center gap-4">
              {!user ? (
                <>
                  <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                    Seja um Anfitrião
                  </Link>
                  <Link href="/login">
                    <Button variant="default">Entrar</Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href={isHost ? "/dashboard/host" : "/dashboard/tutor"}
                    className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                  >
                    Meu Painel
                  </Link>
                  <form action={logout}>
                    <Button variant="outline" type="submit">Sair</Button>
                  </form>
                </>
              )}
            </nav>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          {children}
        </main>

        <footer className="border-t bg-white py-6 md:py-8">
          <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} MyCarePet. Todos os direitos reservados.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Link href="#" className="hover:underline">Termos</Link>
              <Link href="#" className="hover:underline">Privacidade</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
