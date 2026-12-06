"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useForm, type FieldPath, type FieldValues, type Resolver, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { getApplication, isApiError, uploadFile } from "@/api";
import { Button, Modal, useToast } from "@/components/ui";
import { FileUploadProvider, type DraftStatus } from "@/components/form";
import { mergeDeep } from "@/lib/object";
import {
  clearCurrentApplicationId,
  getCurrentApplicationId,
  setCurrentApplicationId,
} from "@/lib/storage/current-application";
import { clearDraft, parseDraft, readDraftRaw, saveDraft, stripDeadFiles, type Draft } from "@/lib/storage/draft";
import { messages } from "@/lib/validation/messages";
import type { ApplicationForm } from "@/types/application";
import { emptyApplicationForm } from "../_lib/defaults";
import { guardRedirect } from "../_lib/guard";
import { getPendingStep, type PendingStep } from "../_lib/pending";
import { APPLY_ROUTES, isPostSubmitPage, stepHref, type ApplyPageId } from "../_lib/routes";
import { APPLY_STEPS, fullSchema, isStepSlug } from "../_lib/steps";

type ApplyContextValue = {
  form: UseFormReturn<ApplicationForm>;
  /** สถานะร่างสำหรับ FooterActionBar */
  draftStatus: DraftStatus;
  /** ตอบคำถามเรื่องใบสมัครค้างและร่างแล้ว: ใช้ค่าในฟอร์มได้ */
  ready: boolean;
  /** หน้าแจ้งว่ากำลังแสดงอยู่ (ตั้ง schema, lastStep และตัวกันข้ามหน้า) */
  setPage: (page: ApplyPageId) => void;
  /** เรียกหลังส่งใบสมัครสำเร็จ: จำ applicationId ลบร่าง และหยุดบันทึกร่าง */
  markSubmitted: (applicationId: string) => void;
  /** เรียกเมื่อถึงหน้า done: ล้าง applicationId ครั้งหน้าที่เข้า /apply จะเริ่มใบสมัครใหม่ */
  finishApplication: () => void;
};

/** ใบสมัครที่ส่งแล้วแต่ยังดำเนินการไม่ครบ */
type PendingApplication = { id: string; no: string; step: PendingStep };

const ApplyContext = createContext<ApplyContextValue | null>(null);

const AUTOSAVE_DELAY = 1000;

const PENDING_STEP_TEXT: Record<PendingStep, string> = {
  payment: "ชำระค่าสมัคร",
  agreement: "มอบตัว",
};

const PENDING_STEP_ROUTE: Record<PendingStep, string> = {
  payment: APPLY_ROUTES.payment,
  agreement: APPLY_ROUTES.agreement,
};

/** schema ของหน้า: ขั้นฟอร์ม = schema ของขั้น · review = ทุกขั้น · อื่นๆ = ไม่ตรวจ */
function schemaFor(page: ApplyPageId): z.ZodType | null {
  if (page === "review") return fullSchema;
  if (isStepSlug(page)) return APPLY_STEPS.find((s) => s.slug === page)?.schema ?? null;
  return null;
}

/** โหลดร่างตอน mount ครั้งแรก · ฝั่ง server (prerender) ไม่มี storage จึงคืน null ทันที */
function readInitialDraft(): Draft<ApplicationForm> | null {
  if (typeof window === "undefined") return null;
  return parseDraft<ApplicationForm>(readDraftRaw());
}

const noopSubscribe = () => () => {};

/** false ตอน prerender และตอน hydrate · true หลัง hydrate แล้ว */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * ครอบทุกหน้าใต้ /apply: react-hook-form ตัวเดียวคุมทั้งฟอร์ม
 * - resolver ใช้ schema ของหน้าปัจจุบัน
 * - บันทึกร่างอัตโนมัติ (debounce 1 วินาที) หลังตอบคำถามเรื่องร่างแล้ว
 * - เข้าหน้าฟอร์มแล้วเช็กตามลำดับ: ① ใบสมัครที่ส่งแล้วแต่ยังไม่ครบ ② ร่างที่กรอกค้าง
 */
export function ApplyProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();

  const schemaRef = useRef<z.ZodType | null>(null);
  const pageRef = useRef<ApplyPageId>("prepare");
  const submittedRef = useRef(false);

  const resolver = useCallback<Resolver<ApplicationForm>>((values, context, options) => {
    const schema = schemaRef.current;
    if (!schema) return { values, errors: {} };
    // raw: คืนค่าทั้งฟอร์มตามเดิม (schema ของขั้นตัด key ของขั้นอื่นทิ้ง)
    const zodSchema = schema as unknown as z.ZodType<FieldValues, FieldValues>;
    return (zodResolver(zodSchema, undefined, { raw: true }) as unknown as Resolver<ApplicationForm>)(
      values,
      context,
      options,
    );
  }, []);

  const form = useForm<ApplicationForm>({
    defaultValues: emptyApplicationForm(),
    resolver,
    mode: "onTouched",
    // หน้าเลื่อนจอไปช่องแรกที่ error เองตามลำดับในหน้า (focusFirstInvalid)
    shouldFocusError: false,
  });

  // ค่าจาก storage อ่านตอน mount (ตอน hydrate state อาจต่างจาก server แต่ markup เหมือนกัน
  // เพราะ Modal เปิดผ่าน effect และ ready รอ hydrate ก่อน)
  const hydrated = useHydrated();
  const [initialDraft] = useState(readInitialDraft);
  const [draftDecided, setDraftDecided] = useState(() => initialDraft === null);
  const [appId, setAppId] = useState(getCurrentApplicationId);
  /** applicationId ที่เช็กสถานะแล้วตั้งแต่เข้าหน้าฟอร์มรอบนี้ */
  const [checkedAppId, setCheckedAppId] = useState<string | null>(null);
  const [pendingApp, setPendingApp] = useState<PendingApplication | null>(null);
  const [page, setPageState] = useState<ApplyPageId | null>(null);
  const [submitted, setSubmittedState] = useState(false);
  const [draftStatus, setDraftStatus] = useState<DraftStatus>("idle");

  const setSubmitted = useCallback((value: boolean) => {
    submittedRef.current = value;
    setSubmittedState(value);
  }, []);

  const setPage = useCallback((next: ApplyPageId) => {
    pageRef.current = next;
    schemaRef.current = schemaFor(next);
    setPageState(next);
    // ออกไปหน้าหลังส่ง → กลับมาหน้าฟอร์มเมื่อไรให้เช็กสถานะใบสมัครใหม่
    if (isPostSubmitPage(next)) {
      setCheckedAppId(null);
      setPendingApp(null);
    }
  }, []);

  /** ล้างใบสมัครปัจจุบันและเริ่มฟอร์มว่าง (ร่างในเครื่องไม่แตะ) */
  const resetApplication = useCallback(() => {
    clearCurrentApplicationId();
    setAppId(null);
    setCheckedAppId(null);
    setPendingApp(null);
    // ล้างค่าเฉพาะฟอร์มที่ส่งไปแล้ว ตอนนั้นยังไม่บันทึกร่างจึงไม่มีร่างว่างถูกเขียนทับ
    if (submittedRef.current) {
      form.reset(emptyApplicationForm());
      setSubmitted(false);
    }
  }, [form, setSubmitted]);

  const markSubmitted = useCallback(
    (applicationId: string) => {
      setCurrentApplicationId(applicationId);
      setAppId(applicationId);
      // ไม่ต้องเช็กซ้ำระหว่างรอไปหน้าชำระเงิน
      setCheckedAppId(applicationId);
      setPendingApp(null);
      setSubmitted(true);
      clearDraft();
    },
    [setSubmitted],
  );

  const onFormPage = page !== null && !isPostSubmitPage(page);
  const checkingApp = onFormPage && appId !== null && checkedAppId !== appId;
  const askApp = onFormPage && !checkingApp && pendingApp !== null && pendingApp.id === appId;
  const appResolved = !checkingApp && !askApp;
  const askDraft = onFormPage && appResolved && !draftDecided;

  /* ---------- ① ใบสมัครที่ส่งแล้วแต่ยังไม่ครบ ---------- */
  useEffect(() => {
    if (!checkingApp || appId === null) return;
    let cancelled = false;
    getApplication(appId).then(
      (app) => {
        if (cancelled) return;
        const step = getPendingStep(app);
        if (step) setPendingApp({ id: appId, no: app.no, step });
        else resetApplication();
        setCheckedAppId(appId);
      },
      (err: unknown) => {
        if (cancelled) return;
        // ไม่พบใบสมัครแล้ว → เริ่มใหม่ · error อื่นปล่อยผ่าน (ไม่บล็อกผู้ปกครอง)
        if (isApiError(err) && err.code === "NOT_FOUND") resetApplication();
        setCheckedAppId(appId);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [checkingApp, appId, resetApplication]);

  const continuePendingApp = () => {
    if (!pendingApp) return;
    router.push(PENDING_STEP_ROUTE[pendingApp.step]);
  };

  const startNewStudent = () => {
    resetApplication();
    if (page !== "prepare") router.push(APPLY_ROUTES.prepare);
  };

  /* ---------- ② ร่างที่กรอกค้าง ---------- */
  const resumeDraft = () => {
    if (!initialDraft) return;
    const { values, clearedPaths } = stripDeadFiles(initialDraft.values);
    form.reset(mergeDeep(emptyApplicationForm(), values));
    for (const path of clearedPaths) {
      form.setError(path as FieldPath<ApplicationForm>, { type: "reattach", message: messages.reattachFile });
    }
    if (clearedPaths.length > 0) {
      toast.show({ type: "error", message: `${messages.reattachFile} (${clearedPaths.length} ไฟล์)` });
    }
    setDraftDecided(true);
    if (isStepSlug(initialDraft.lastStep)) router.push(stepHref(initialDraft.lastStep));
  };

  const startOver = () => {
    clearDraft();
    form.reset(emptyApplicationForm());
    setDraftDecided(true);
    if (page !== "prepare") router.push(APPLY_ROUTES.prepare);
  };

  /* ---------- บันทึกร่างอัตโนมัติ ---------- */
  const autosave = draftDecided && !submitted;
  useEffect(() => {
    if (!autosave) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        setDraftStatus("saving");
        clearTimeout(timer);
        timer = setTimeout(() => {
          const lastStep = isStepSlug(pageRef.current) ? pageRef.current : "general";
          setDraftStatus(saveDraft(values, lastStep) ? "saved" : "error");
        }, AUTOSAVE_DELAY);
      },
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [autosave, form]);

  /* ---------- กันข้ามหน้า ---------- */
  // หน้าหลังส่ง: เช็กครั้งเดียวตอนเข้าหน้า (หน้า done ล้าง applicationId ทีหลังได้โดยไม่ถูกพาออก)
  useEffect(() => {
    if (page && isPostSubmitPage(page) && getCurrentApplicationId() === null) {
      router.replace(APPLY_ROUTES.prepare);
    }
  }, [page, router]);

  // หน้าฟอร์ม: รอตอบเรื่องใบสมัครค้างและร่างก่อน
  useEffect(() => {
    if (!page || isPostSubmitPage(page) || !appResolved || !draftDecided) return;
    const target = guardRedirect(page, form.getValues(), false);
    if (target) router.replace(target);
  }, [page, appResolved, draftDecided, form, router]);

  const value = useMemo<ApplyContextValue>(
    () => ({
      form,
      draftStatus,
      ready: hydrated && appResolved && draftDecided,
      setPage,
      markSubmitted,
      finishApplication: resetApplication,
    }),
    [form, draftStatus, hydrated, appResolved, draftDecided, setPage, markSubmitted, resetApplication],
  );

  return (
    <ApplyContext.Provider value={value}>
      {/* ช่องแนบไฟล์ทุกช่องในฟอร์มอัปโหลดทันทีและเก็บ FileRef */}
      <FileUploadProvider upload={uploadFile}>{children}</FileUploadProvider>

      <Modal
        open={askApp}
        onClose={() => {}}
        title="มีใบสมัครที่บันทึกแล้วแต่ยังดำเนินการไม่ครบ"
        hideCloseButton
        disableBackdropClose
        footer={
          <>
            <Button variant="secondary" onClick={startNewStudent}>
              สมัครให้นักเรียนคนใหม่
            </Button>
            <Button onClick={continuePendingApp} autoFocus>
              ดำเนินการต่อ
            </Button>
          </>
        }
      >
        {pendingApp && (
          <p className="text-text-muted">
            เลขที่ใบสมัคร {pendingApp.no} ยังไม่ได้{PENDING_STEP_TEXT[pendingApp.step]}
          </p>
        )}
      </Modal>

      <Modal
        open={askDraft}
        onClose={() => {}}
        title="พบข้อมูลที่กรอกค้างไว้"
        hideCloseButton
        disableBackdropClose
        footer={
          <>
            <Button variant="secondary" onClick={startOver}>
              เริ่มใหม่
            </Button>
            <Button onClick={resumeDraft} autoFocus>
              กรอกต่อ
            </Button>
          </>
        }
      >
        <p className="text-text-muted">ต้องการกรอกต่อหรือเริ่มใหม่</p>
      </Modal>
    </ApplyContext.Provider>
  );
}

/** ใช้ภายใต้ <ApplyProvider> เท่านั้น */
export function useApply(): ApplyContextValue {
  const ctx = useContext(ApplyContext);
  if (!ctx) throw new Error("useApply ต้องใช้ภายใน <ApplyProvider>");
  return ctx;
}

/** แจ้ง provider ว่ากำลังอยู่หน้าไหน (ตั้ง schema / lastStep / ตัวกันข้ามหน้า) */
export function useApplyPage(page: ApplyPageId): ApplyContextValue {
  const ctx = useApply();
  const { setPage } = ctx;
  useEffect(() => {
    setPage(page);
  }, [page, setPage]);
  return ctx;
}
