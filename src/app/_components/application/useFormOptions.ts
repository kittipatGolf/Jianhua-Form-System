"use client";

import { useEffect, useState } from "react";
import type { FormOptions } from "@/types/content";
import { getFormOptions } from "@/api";

/** ตัวเลือกที่โหลดแล้ว: ใช้ร่วมกันทุกขั้น (โหลดครั้งเดียวต่อการเปิดหน้า) */
let cache: Promise<FormOptions> | null = null;

function loadOptions(): Promise<FormOptions> {
  cache ??= getFormOptions().catch((err: unknown) => {
    cache = null; // โหลดไม่ได้: ครั้งหน้าลองใหม่
    throw err;
  });
  return cache;
}

/**
 * ตัวเลือกของฟอร์มสมัครจาก getFormOptions() · null ระหว่างโหลดหรือโหลดไม่ได้
 * (Select ว่างไว้ ผู้ใช้ refresh ได้ · backend ตรวจซ้ำตอนส่ง)
 */
export function useFormOptions(): FormOptions | null {
  const [options, setOptions] = useState<FormOptions | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadOptions().then(
      (o) => !cancelled && setOptions(o),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, []);
  return options;
}
