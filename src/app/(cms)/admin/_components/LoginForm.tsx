"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { DemoAccount } from "@/types/admin";
import { ADMIN_ROLE_LABEL, safeAdminNext } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { errorMessage, getDemoAccounts, login } from "@/api";
import { Alert, Button, Input, Panel } from "@/components/ui";
import { Field } from "@/components/form";

const { login: text } = content.cms;

const loginSchema = z.object({
  email: z.string().trim().min(1, messages.required).pipe(z.email(messages.email)),
  password: z.string().min(1, messages.required),
});

type LoginValues = z.input<typeof loginSchema>;

/**
 * A01 เข้าสู่ระบบ · A01b ไม่สำเร็จ: Alert error เหนือช่อง (ข้อมูลที่กรอกยังอยู่)
 * สำเร็จ → หน้าที่ขอเปิดไว้ (?next=) หรือ /admin · ปุ่มมี loading กันกดซ้ำ
 * โหมด mock: แสดงบัญชีทดสอบให้กดเข้าสู่ระบบได้ทันที
 */
export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  /** ปุ่มที่กำลังเข้าสู่ระบบ: "form" หรืออีเมลของบัญชีทดสอบ (null = ว่าง) · กันกดซ้ำและบอกว่าปุ่มไหน loading */
  const [pending, setPending] = useState<string | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), mode: "onTouched" });

  useEffect(() => {
    let cancelled = false;
    getDemoAccounts().then(
      (list) => !cancelled && setDemoAccounts(list),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = async (email: string, password: string, source: string) => {
    if (pending) return;
    setPending(source);
    setError(null);
    try {
      await login(email, password);
      // ยัง loading ไว้ระหว่างเปลี่ยนหน้า (กันกดซ้ำ)
      router.replace(safeAdminNext(new URLSearchParams(window.location.search).get("next")));
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setPending(null);
    }
  };

  const onSubmit = handleSubmit(({ email, password }) => signIn(email, password, "form"));

  const signInAs = (account: DemoAccount) => {
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    void signIn(account.email, account.password, account.email);
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {error && <Alert type="error">{error}</Alert>}
        <Field label={text.email} error={errors.email?.message}>
          {(p) => (
            <Input
              {...p}
              {...register("email")}
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
            />
          )}
        </Field>
        <Field label={text.password} error={errors.password?.message}>
          {(p) => <Input {...p} {...register("password")} type="password" autoComplete="current-password" />}
        </Field>
        <Button type="submit" fullWidth loading={pending === "form"} disabled={pending !== null && pending !== "form"}>
          {text.submit}
        </Button>
        <p className="text-caption text-text-muted">{text.forgot}</p>
      </form>

      {demoAccounts.length > 0 && (
        <Panel className="flex flex-col gap-3">
          <div className="flex flex-col">
            <h2 className="text-label text-text">{text.demoTitle}</h2>
            <p className="text-caption text-text-muted">{text.demoHint}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {demoAccounts.map((account) => (
              <li key={account.email} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-label text-text">
                    {ADMIN_ROLE_LABEL[account.role]} · {account.name}
                  </span>
                  <span className="truncate text-caption text-text-muted">{account.email}</span>
                  <span className="text-caption text-text-muted">
                    {text.demoPassword} {account.password}
                  </span>
                </span>
                <Button
                  variant="secondary"
                  loading={pending === account.email}
                  disabled={pending !== null && pending !== account.email}
                  onClick={() => signInAs(account)}
                  aria-label={`${text.submit}เป็น${ADMIN_ROLE_LABEL[account.role]} ${account.name}`}
                >
                  {text.submit}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
