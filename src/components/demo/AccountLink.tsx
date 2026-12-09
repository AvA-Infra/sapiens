"use client";

import Link from "next/link";
import { LogIn, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { isDemoMode } from "@/lib/demo/mode";
import { firstName, useDemoUser } from "@/lib/demo/store";

/**
 * Botão "Área do aluno" do header. No modo demonstração, com a conta de teste logada,
 * mostra o nome da pessoa e leva para a área do aluno da demonstração.
 */
export function AccountLink({ variant }: { variant: "desktop" | "mobile" }) {
  const { user } = useDemoUser();
  const demo = isDemoMode && user;
  const href = demo ? "/demo/aluno" : "/aluno";
  const label = demo ? `Área do aluno de ${user.nome}` : "Área do aluno";

  if (variant === "mobile") {
    return (
      <Link
        href={href}
        prefetch={false}
        aria-label={label}
        className="flex h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900"
      >
        {demo ? (
          <>
            <UserRound className="size-[1.125rem] text-brand" aria-hidden />
            <span className="max-w-[6rem] truncate max-[359px]:sr-only">{firstName(user.nome)}</span>
          </>
        ) : (
          <LogIn className="size-[1.125rem]" aria-hidden />
        )}
      </Link>
    );
  }
  return (
    <Button href={href} prefetch={false} size="sm" variant="secondary" className="whitespace-nowrap" aria-label={label}>
      {demo ? <UserRound className="size-4 text-brand" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
      <span className="max-xl:sr-only">{demo ? firstName(user.nome) : "Área do aluno"}</span>
    </Button>
  );
}
