import { LoginForm } from "@/features/auth";

export default async function Page({ searchParams }: PageProps<"/auth/login">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  // Saving while signed out sends the user here with the page to come back to (see SaveButton).
  const returningToSave = nextPath?.startsWith("/?url=");

  return (
    <main className="mx-auto w-full max-w-sm py-10">
      <LoginForm
        notice={returningToSave ? "로그인하면 보던 글로 돌아갑니다. 거기서 저장을 다시 눌러 주세요." : undefined}
        signUpHref={nextPath ? `/auth/sign-up?next=${encodeURIComponent(nextPath)}` : "/auth/sign-up"}
      />
    </main>
  );
}
