import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/features/profile";
import { getMyProfile } from "@/features/profile/server";

export default async function SettingsPage() {
  // Authorize from the server-verified user, not from client state or the proxy redirect alone.
  const profile = await getMyProfile();
  if (!profile) redirect("/auth/login?next=/settings");

  return (
    <main className="mx-auto w-full max-w-lg py-10">
      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={1} className="text-lg">
            설정
          </CardTitle>
          <CardDescription>내 프로필을 확인하고 표시 이름을 바꿉니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} />
        </CardContent>
      </Card>
    </main>
  );
}
