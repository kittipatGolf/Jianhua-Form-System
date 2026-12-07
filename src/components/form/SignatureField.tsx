"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type AriaAttributes,
  type PointerEvent,
} from "react";
import { Button, ErrorText, Icon, Input } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { SignatureValue } from "@/lib/validation/schemas";

export type { SignatureValue };

/** ความหนาเส้นลายเซ็น (px ก่อนคูณ devicePixelRatio) */
const STROKE_WIDTH = 2.5;

export type SignatureFieldProps = Pick<
  AriaAttributes,
  "aria-describedby" | "aria-invalid" | "aria-required" | "aria-labelledby"
> & {
  /**
   * "draw" (ตั้งต้น) = วาดบน canvas เก็บเป็น { mode: "draw", dataUrl } (PNG)
   * "typed" = พิมพ์ชื่อในช่องข้อความ เก็บเป็น { mode: "typed", text } (เผื่อใช้ในอนาคต)
   */
  mode?: "draw" | "typed";
  /** กรอบวาดแบบเส้นประพร้อมไอคอนปากกา */
  variant?: "default" | "dashed";
  /** ค่าลายมือชื่อ · null = ยังไม่ได้ลงชื่อ */
  value?: SignatureValue | null;
  /** ส่งค่าใหม่หลังวาดเสร็จแต่ละเส้น หรือ null เมื่อกด "ล้าง" / ลบข้อความจนว่าง */
  onChange?: (value: SignatureValue | null) => void;
  onBlur?: () => void;
  /** true = สถานะ error · string = แสดงข้อความ error */
  error?: boolean | string;
  disabled?: boolean;
  /** id ของ canvas (หรือช่องข้อความเมื่อ mode="typed") */
  id?: string;
  className?: string;
};

/**
 * ช่องลงลายมือชื่อ: วาดด้วยเมาส์ นิ้ว หรือปากกา (pointer events) ปรับความคมตาม devicePixelRatio
 * ยังไม่ได้วาด = ยังไม่กรอก (value = null) · มีปุ่ม "ล้าง"
 */
export const SignatureField = forwardRef<HTMLElement, SignatureFieldProps>(
  function SignatureField(
    {
      mode = "draw",
      variant = "default",
      value,
      onChange,
      onBlur,
      error,
      disabled,
      id,
      className,
      "aria-describedby": describedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      "aria-labelledby": labelledBy,
    },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const drawingRef = useRef(false);
    const valueRef = useRef(value);
    const [drawing, setDrawing] = useState(false);

    useImperativeHandle(
      ref,
      () => (mode === "draw" ? canvasRef.current : inputRef.current) as HTMLElement,
      [mode],
    );

    const autoId = useId();
    const baseId = id ?? autoId;
    const errorId = typeof error === "string" && error ? `${baseId}-error` : undefined;
    const invalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";
    const ariaDescribedBy = cx(describedBy, errorId) || undefined;

    useEffect(() => {
      valueRef.current = value;
    });

    // ตั้งขนาด canvas ตามขนาดจริง × devicePixelRatio และวาดลายเซ็นเดิมกลับเมื่อขนาดเปลี่ยน
    useEffect(() => {
      if (mode !== "draw") return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const setup = () => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = STROKE_WIDTH;
        // สีเส้นมาจาก token ผ่าน class text-text บน canvas
        ctx.strokeStyle = getComputedStyle(canvas).color;
        const current = valueRef.current;
        if (current?.mode === "draw" && current.dataUrl) {
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
          img.src = current.dataUrl;
        }
      };

      setup();
      const observer = new ResizeObserver(setup);
      observer.observe(canvas);
      return () => observer.disconnect();
    }, [mode]);

    // ค่าถูกล้างจากภายนอก (เช่น reset ฟอร์ม) → ล้าง canvas
    useEffect(() => {
      if (value) return;
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    }, [value]);

    const point = (e: PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
      if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
      const ctx = e.currentTarget.getContext("2d");
      if (!ctx) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drawingRef.current = true;
      setDrawing(true);
      const { x, y } = point(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      // แตะครั้งเดียวก็เป็นจุด
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    };

    const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
      if (!drawingRef.current) return;
      const ctx = e.currentTarget.getContext("2d");
      if (!ctx) return;
      const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
      const rect = e.currentTarget.getBoundingClientRect();
      for (const ev of events) ctx.lineTo(ev.clientX - rect.left, ev.clientY - rect.top);
      ctx.stroke();
    };

    const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
      if (!drawingRef.current) return;
      drawingRef.current = false;
      setDrawing(false);
      onChange?.({ mode: "draw", dataUrl: e.currentTarget.toDataURL("image/png") });
    };

    const clear = () => {
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      onChange?.(null);
      canvas?.focus();
    };

    if (mode === "typed") {
      return (
        <div className={cx("flex flex-col gap-1", className)}>
          <Input
            ref={inputRef}
            id={baseId}
            value={value?.mode === "typed" ? value.text : ""}
            onChange={(e) =>
              onChange?.(e.target.value ? { mode: "typed", text: e.target.value } : null)
            }
            onBlur={onBlur}
            disabled={disabled}
            placeholder="พิมพ์ชื่อ-นามสกุล"
            aria-describedby={ariaDescribedBy}
            aria-invalid={invalid || undefined}
            aria-required={ariaRequired}
            aria-labelledby={labelledBy}
          />
          {errorId && <ErrorText id={errorId}>{error}</ErrorText>}
        </div>
      );
    }

    const empty = !value && !drawing;
    const dashed = variant === "dashed";

    return (
      <div className={cx("flex flex-col gap-2", className)}>
        <div
          className={cx(
            "relative h-40 w-full overflow-hidden border bg-surface rounded-input",
            dashed && "border-strong border-dashed",
            invalid ? "border-danger" : "border-border-field",
            disabled && "bg-surface-muted",
          )}
        >
          <canvas
            ref={canvasRef}
            id={baseId}
            tabIndex={disabled ? -1 : 0}
            aria-label="ช่องลงลายมือชื่อ ใช้เมาส์ นิ้ว หรือปากกาวาด"
            aria-labelledby={labelledBy ? `${labelledBy} ${baseId}` : undefined}
            aria-describedby={ariaDescribedBy}
            aria-invalid={invalid || undefined}
            aria-required={ariaRequired}
            aria-disabled={disabled || undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onBlur={onBlur}
            className={cx(
              "focus-ring absolute inset-0 size-full touch-none text-text",
              disabled ? "cursor-not-allowed" : "cursor-crosshair",
            )}
          />
          {empty && (
            <span className={cx(
              "pointer-events-none absolute inset-0 text-text-muted",
              dashed ? "flex flex-col items-center justify-center gap-1.5 text-caption" : "grid place-items-center text-secondary",
            )}>
              {dashed && <Icon name="pen" size="lg" />}
              <span>เซ็นชื่อในกรอบนี้</span>
            </span>
          )}
          {!dashed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-dashed border-border"
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          {errorId ? <ErrorText id={errorId}>{error}</ErrorText> : <span />}
          <Button
            variant={dashed ? "link" : "ghost"}
            iconLeft={dashed ? undefined : "x"}
            onClick={clear}
            disabled={disabled || (!dashed && !value)}
          >
            ล้าง
          </Button>
        </div>
      </div>
    );
  },
);
