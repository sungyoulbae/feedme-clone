import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth";
import { ThemeToggle } from "@/features/theme";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims.sub);

  return (
    <header className="flex items-center justify-between py-4">
      <Link href="/" className="flex items-baseline gap-2 font-heading text-lg font-semibold">
        feedme <span className="text-sm font-normal text-muted-foreground">웹 페이지 → Markdown</span>
      </Link>
      <nav className="flex items-center gap-1" aria-label="계정">
        {signedIn ? (
          <>
            <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              설정
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
