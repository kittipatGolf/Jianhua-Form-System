"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

export type ToastType = "success" | "error";

export type ToastOptions = {
  type: ToastType;
  message: ReactNode;
  /** เวลาก่อนหายเอง (ms) ตั้งต้น 4000 */
  duration?: number;
};

type ToastItem = { id: number; type: ToastType; message: ReactNode };

type ToastContextValue = {
  /** แสดง toast คืน id สำหรับปิดเองก่อนเวลา */
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 4000;

/**
 * ตัวจัดการ toast ของทั้งระบบ: ครอบไว้ที่ layout ครั้งเดียว แล้วเรียก useToast() จากที่ไหนก็ได้
 * แจ้ง screen reader ผ่าน aria-live (error ใช้ role="alert")
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    ({ type, message, duration = DEFAULT_DURATION }: ToastOptions) => {
      const id = ++nextId.current;
      setToasts((list) => [...list, { id, type, message }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      );
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-page-mobile md:inset-x-auto md:end-6 md:items-end md:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 bg-inverse py-3 ps-4 pe-2 text-body text-text-on-primary shadow-overlay rounded-card"
          >
            <Icon
              name={t.type === "success" ? "check-circle" : "x-circle"}
              className={cx("mt-0.5", t.type === "success" ? "text-success-bg" : "text-danger-bg")}
            />
            <div className="min-w-0 flex-1 py-0.5">{t.message}</div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="ปิดการแจ้งเตือน"
              className="focus-ring -my-2 inline-flex size-touch shrink-0 items-center justify-center rounded-button"
            >
              <Icon name="x" size="sm" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** เรียก toast: `const toast = useToast(); toast.show({ type: "success", message: "บันทึกแล้ว" })` */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast ต้องใช้ภายใน <ToastProvider>");
  return ctx;
}
