"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { updateDisplayName, type UpdateProfileState } from "../actions";
import type { Profile } from "../server";

const dateTime = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Seoul" });

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(updateDisplayName, {
    status: "idle",
  });

  return (
    <form action={action}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">이메일</FieldLabel>
          <Input id="email" value={profile.email} readOnly disabled />
          <FieldDescription>이메일은 바꿀 수 없습니다.</FieldDescription>
        </Field>
        <Field data-invalid={state.status === "error" || undefined}>
          <FieldLabel htmlFor="display_name">표시 이름</FieldLabel>
          <Input id="display_name" name="display_name" defaultValue={profile.display_name ?? ""} maxLength={50} />
          {state.status === "error" && <FieldError>{state.message}</FieldError>}
          {state.status === "saved" && <FieldDescription role="status">저장했습니다.</FieldDescription>}
        </Field>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <span data-testid="profile-created">가입: {dateTime.format(new Date(profile.created_at))}</span>
          <span data-testid="profile-updated">마지막 수정: {dateTime.format(new Date(profile.updated_at))}</span>
        </div>
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "저장 중…" : "저장"}
        </Button>
      </FieldGroup>
    </form>
  );
}
