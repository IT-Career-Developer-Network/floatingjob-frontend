"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon } from "lucide-react";
import { useCallback, useId, useMemo, useState } from "react";
import {
  Controller,
  type ControllerRenderProps,
  useForm,
} from "react-hook-form";
import { z } from "zod";

import { PasskeyButton } from "@/components/passkey-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { usePasskeySupport } from "@/hooks/use-passkey-support";

const OTP_LENGTH = 6;

const credentialsSchema = z.object({
  email: z.email({ error: "이메일 형식이 아닙니다." }),
  password: z.string().min(1, { error: "비밀번호를 입력해 주세요." }),
});

const totpSchema = z.object({
  code: z
    .string()
    .length(OTP_LENGTH, { error: `${OTP_LENGTH}자리를 입력해 주세요.` }),
});

type CredentialsValues = z.infer<typeof credentialsSchema>;
type TotpValues = z.infer<typeof totpSchema>;

type OtpRenderProps = {
  field: ControllerRenderProps<TotpValues, "code">;
};

type CredentialsStepProps = {
  onSubmit: (values: CredentialsValues) => void;
};

function CredentialsStep({ onSubmit }: CredentialsStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CredentialsValues>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: "", password: "" },
  });

  const passkeySupported = usePasskeySupport();
  const emailId = useId();
  const passwordId = useId();

  const submit = useMemo(
    () => handleSubmit(onSubmit),
    [handleSubmit, onSubmit],
  );

  return (
    <>
      <CardHeader>
        <CardTitle>로그인</CardTitle>
        <CardDescription>
          floating jobs 관리자 계정으로 들어갑니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor={emailId}>이메일</FieldLabel>
              <Input
                id={emailId}
                type="email"
                autoComplete="username webauthn"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError errors={[errors.email]} />
            </Field>
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor={passwordId}>비밀번호</FieldLabel>
              <Input
                id={passwordId}
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              다음
            </Button>
            {passkeySupported ? (
              <>
                <FieldSeparator>또는</FieldSeparator>
                <PasskeyButton label="패스키로 로그인" />
              </>
            ) : null}
          </FieldGroup>
        </form>
      </CardContent>
    </>
  );
}

type ChallengeStepProps = {
  email: string;
  onSubmit: (values: TotpValues) => void;
  onBack: () => void;
};

function ChallengeStep({ email, onSubmit, onBack }: ChallengeStepProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TotpValues>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: "" },
  });

  const passkeySupported = usePasskeySupport();
  const codeId = useId();

  const submit = useMemo(
    () => handleSubmit(onSubmit),
    [handleSubmit, onSubmit],
  );

  const renderOtp = useCallback(
    ({ field }: OtpRenderProps) => (
      <InputOTP
        id={codeId}
        maxLength={OTP_LENGTH}
        autoFocus
        containerClassName="justify-center"
        value={field.value}
        onChange={field.onChange}
        onBlur={field.onBlur}
      >
        <InputOTPGroup>
          {Array.from({ length: OTP_LENGTH }, (_, index) => (
            <InputOTPSlot
              // biome-ignore lint/suspicious/noArrayIndexKey: 자리 수는 고정이고 순서가 바뀌지 않는다
              key={index}
              index={index}
              className="size-11 text-base"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    ),
    [codeId],
  );

  return (
    <>
      <CardHeader>
        <CardTitle>2단계 인증</CardTitle>
        <CardDescription className="truncate">{email}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.code} className="items-center">
              <FieldLabel htmlFor={codeId}>인증 앱의 6자리 코드</FieldLabel>
              <Controller control={control} name="code" render={renderOtp} />
              <FieldError errors={[errors.code]} className="text-center" />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              확인
            </Button>
            {passkeySupported ? (
              <>
                <FieldSeparator>또는</FieldSeparator>
                <PasskeyButton label="패스키로 인증" />
              </>
            ) : null}
            <Button type="button" variant="ghost" onClick={onBack}>
              <ArrowLeftIcon />
              다른 계정으로 로그인
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </>
  );
}

export function LoginForm() {
  const [email, setEmail] = useState<string | null>(null);

  const handleCredentials = useCallback((values: CredentialsValues) => {
    setEmail(values.email);
  }, []);

  const handleTotp = useCallback(() => {}, []);

  const handleBack = useCallback(() => setEmail(null), []);

  return (
    <Card>
      {email === null ? (
        <CredentialsStep onSubmit={handleCredentials} />
      ) : (
        <ChallengeStep
          email={email}
          onSubmit={handleTotp}
          onBack={handleBack}
        />
      )}
    </Card>
  );
}
