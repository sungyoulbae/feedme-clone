"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

import { parseHttpUrl } from "../url";

const INVALID_URL_MESSAGE = "올바른 URL을 입력해 주세요. 예: https://example.com/article";

type UrlFormProps = {
  pending: boolean;
  onSubmit: (url: string) => void;
  onClear: () => void;
  initialValue?: string;
};

export function UrlForm({ pending, onSubmit, onClear, initialValue = "" }: UrlFormProps) {
  const [value, setValue] = useState(initialValue);
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = parseHttpUrl(value);
    if (!url) {
      setInvalid(true);
      return;
    }
    onSubmit(value.trim());
  }

  function handleClear() {
    setValue("");
    setInvalid(false);
    onClear();
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field data-invalid={invalid || undefined}>
        <FieldLabel htmlFor="page-url" className="sr-only">
          웹 페이지 URL
        </FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <InputGroup className="sm:flex-1">
            <InputGroupInput
              ref={inputRef}
              id="page-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/article"
              value={value}
              aria-invalid={invalid || undefined}
              onChange={(event) => {
                setValue(event.target.value);
                setInvalid(false);
              }}
            />
            {value && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" aria-label="지우기" title="지우기" onClick={handleClear}>
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          <Button type="submit" disabled={pending || !value.trim()}>
            {pending && <Spinner data-icon="inline-start" aria-hidden />}
            {pending ? "변환 중…" : "변환"}
          </Button>
        </div>
        {invalid ? (
          <FieldError>{INVALID_URL_MESSAGE}</FieldError>
        ) : (
          <FieldDescription>
            로그인이 필요하거나 스크립트로만 그려지는 페이지는 본문을 가져오지 못할 수 있습니다.
          </FieldDescription>
        )}
      </Field>
    </form>
  );
}
