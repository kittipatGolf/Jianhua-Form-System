"use client";

import { useState, type ReactNode } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  DetailList,
  DetailRow,
  EmptyState,
  FileListItem,
  FilterBar,
  IconButton,
  Pagination,
  StatCard,
  Timeline,
  TimelineItem,
  type DataTableColumn,
  Checkbox,
  ConfirmModal,
  CopyButton,
  DatePicker,
  ErrorText,
  FileUpload,
  HelperText,
  Icon,
  Input,
  KeepWords,
  Label,
  Modal,
  Panel,
  RadioGroup,
  ResultState,
  STATUS_META,
  Select,
  Skeleton,
  StatusBadge,
  Switch,
  Tabs,
  iconNames,
  useToast,
  type Status,
  type UploadedFile,
  Stepper,
} from "@/components/ui";
import { formatThaiDate } from "@/lib/date-th";
import { DocChecklistItem, FooterActionBar, FormRow, FormSheet, ReviewList, ReviewSection } from "@/components/form";
import {
  CmsBrand,
  CmsPageHeading,
  CmsSidebar,
  CmsTopBar,
  HeroBanner,
  PageContainer,
  PageHeader,
  PageTitle,
  SiteFooter,
} from "@/components/layouts";
import { ApplyPatternsShowcase, FormShowcase } from "./FormShowcase";
import { SampleForm } from "./SampleForm";
import { unmask } from "@/lib/mask";

/* ---------- โครงหน้า ---------- */

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-4 border border-border bg-surface p-module-mobile rounded-card md:p-module">
      <h2 className="text-h3">{title}</h2>
      {children}
    </section>
  );
}

function Demo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-caption text-text-muted">{label}</span>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </div>
  );
}

/** ช่องกรอกพร้อม Label + Helper/Error แบบประกอบเอง (ชั้น ③ จะมี Field ทำให้อัตโนมัติ) */
function Stack({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-1 md:w-field-1-2">{children}</div>;
}

const SECTIONS = [
  ["icon", "Icon"],
  ["button", "Button"],
  ["label", "Label · HelperText · ErrorText"],
  ["input", "Input"],
  ["select", "Select"],
  ["datepicker", "DatePicker"],
  ["radio", "Radio · RadioGroup"],
  ["checkbox", "Checkbox · Switch"],
  ["badge", "Badge · StatusBadge"],
  ["alert", "Alert"],
  ["tabs", "Tabs"],
  ["skeleton", "Skeleton"],
  ["keepwords", "KeepWords"],
  ["fileupload", "FileUpload"],
  ["modal", "Modal · ConfirmModal · Toast"],
  ["stepper", "Stepper"],
  ["footer-bar", "FooterActionBar"],
  ["review-done", "ReviewSection · Panel · CopyButton · ResultState"],
  ["layouts", "Layouts"],
  ["cms", "CMS: Sidebar · TopBar · PageHeading"],
  ["cms-data", "CMS: StatCard · Card · DataTable · Pagination · FilterBar · DetailRow · Timeline · EmptyState · FileListItem"],
  ["layer-3", "③ Form components"],
  ["form-patterns", "แพทเทิร์น S04/S05"],
  ["sample-form", "ฟอร์มตัวอย่าง (zod)"],
] as const;

const PROVINCES = [
  "กรุงเทพมหานคร",
  "กระบี่",
  "กาญจนบุรี",
  "ขอนแก่น",
  "ชลบุรี",
  "เชียงใหม่",
  "นครปฐม",
  "นนทบุรี",
  "ปทุมธานี",
  "ภูเก็ต",
  "สมุทรปราการ",
  "สงขลา",
].map((p) => ({ value: p, label: p }));

const RELIGIONS = ["พุทธ", "คริสต์", "อิสลาม", "ฮินดู", "ซิกข์", "ไม่นับถือศาสนา"].map((r) => ({
  value: r,
  label: r,
}));

function LayerHeading({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <div id={id} className="flex scroll-mt-6 flex-col gap-1 border-t border-border pt-8">
      <h2 className="text-h2">{title}</h2>
      <p className="text-secondary text-text-muted">{description}</p>
    </div>
  );
}

/* ---------- หน้า ---------- */

export function Showcase() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-page-mobile py-8 md:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h2">UI Components</h1>
        <p className="text-secondary text-text-muted">
          หน้านี้เปิดได้เฉพาะตอน development · ② Core UI → ③ Form components → ฟอร์มตัวอย่าง
        </p>
        <nav aria-label="สารบัญ" className="flex flex-wrap gap-x-4 gap-y-1">
          {SECTIONS.map(([id, title]) => (
            <a key={id} href={`#${id}`} className="focus-ring text-secondary text-primary-text hover:underline">
              {title}
            </a>
          ))}
        </nav>
      </header>

      <IconSection />
      <ButtonSection />
      <LabelSection />
      <InputSection />
      <SelectSection />
      <DatePickerSection />
      <RadioSection />
      <CheckboxSection />
      <BadgeSection />
      <AlertSection />
      <TabsSection />
      <SkeletonSection />
      <KeepWordsSection />
      <FileUploadSection />
      <ModalSection />
      <StepperSection />
      <FooterActionBarSection />
      <ReviewDoneSection />
      <LayoutsSection />
      <CmsSection />
      <CmsDataSection />

      <LayerHeading id="layer-3" title="③ Form components" description="ใช้ react-hook-form + zod จริง กด “ตรวจสอบ” ท้ายส่วนนี้เพื่อดู error ของทุกช่อง" />
      <FormShowcase />
      <ApplyPatternsShowcase />

      <LayerHeading
        id="sample-form"
        title="ฟอร์มตัวอย่าง"
        description="NameGroup + เลขบัตร 13 หลัก + เบอร์โทร + วันเกิด + อายุ + ที่อยู่ + แนบไฟล์ · validate ด้วย zod (ลองเลขบัตร 1-1037-02071-56-1)"
      />
      <SampleForm />
    </div>
  );
}

function IconSection() {
  return (
    <Section id="icon" title="Icon">
      <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {iconNames.map((name) => (
          <div key={name} className="flex flex-col items-center gap-1 p-2 text-center">
            <Icon name={name} size="lg" />
            <span className="text-caption text-text-muted">{name}</span>
          </div>
        ))}
      </div>
      <Demo label='ขนาด sm / md / lg และสีตาม currentColor'>
        <Icon name="check-circle" size="sm" className="text-success" />
        <Icon name="check-circle" className="text-success" />
        <Icon name="check-circle" size="lg" className="text-success" />
        <Icon name="alert-circle" size="lg" className="text-danger" />
      </Demo>
    </Section>
  );
}

function ButtonSection() {
  const variants = ["primary", "secondary", "ghost", "link", "danger"] as const;
  return (
    <Section id="button" title="Button">
      {variants.map((v) => (
        <Demo key={v} label={`variant="${v}" · md / lg / iconLeft / iconRight / loading / disabled`}>
          <Button variant={v}>บันทึก</Button>
          <Button variant={v} size="lg">
            บันทึก
          </Button>
          <Button variant={v} iconLeft="plus">
            เพิ่ม
          </Button>
          <Button variant={v} iconRight="arrow-right">
            ถัดไป
          </Button>
          <Button variant={v} loading>
            กำลังบันทึก
          </Button>
          <Button variant={v} disabled>
            ปิดใช้งาน
          </Button>
        </Demo>
      ))}
      <Demo label="fullWidth · href (ลิงก์หน้าตาเหมือนปุ่ม)">
        <div className="w-full md:w-field-1-2">
          <Button fullWidth size="lg" iconRight="send">
            ส่งใบสมัคร
          </Button>
        </div>
        <Button href="#button" variant="secondary" iconLeft="arrow-left">
          กลับด้านบน
        </Button>
      </Demo>
    </Section>
  );
}

function LabelSection() {
  return (
    <Section id="label" title="Label · HelperText · ErrorText">
      <Demo label="required = true / 'optional' / ไม่ระบุ">
        <Label required>ชื่อ</Label>
        <Label required="optional">ชื่อเล่น</Label>
        <Label>หมายเหตุ</Label>
      </Demo>
      <Demo label="HelperText / ErrorText">
        <div className="flex flex-col gap-1">
          <HelperText>กรอกตามบัตรประชาชน</HelperText>
          <ErrorText>เลขประจำตัวประชาชนไม่ถูกต้อง</ErrorText>
        </div>
      </Demo>
    </Section>
  );
}

function InputSection() {
  const [id13, setId13] = useState("");
  const [phone, setPhone] = useState("");
  return (
    <Section id="input" title="Input">
      <div className="grid gap-6 md:grid-cols-2">
        <Stack>
          <Label htmlFor="in-default">default</Label>
          <Input id="in-default" placeholder="กรอกชื่อ" />
        </Stack>
        <Stack>
          <Label htmlFor="in-filled">filled</Label>
          <Input id="in-filled" defaultValue="สมชาย" />
        </Stack>
        <Stack>
          <Label htmlFor="in-error" required>
            error (aria-invalid)
          </Label>
          <Input id="in-error" defaultValue="12345" aria-invalid aria-describedby="in-error-msg" />
          <ErrorText id="in-error-msg">เลขประจำตัวประชาชนไม่ถูกต้อง</ErrorText>
        </Stack>
        <Stack>
          <Label htmlFor="in-disabled">disabled</Label>
          <Input id="in-disabled" defaultValue="ไม่สามารถแก้ไขได้" disabled />
        </Stack>
        <Stack>
          <Label htmlFor="in-readonly">read-only</Label>
          <Input id="in-readonly" defaultValue="1-2345-67890-12-1" readOnly />
        </Stack>
        <Stack>
          <Label htmlFor="in-hint">hint</Label>
          <Input id="in-hint" placeholder="example@email.com" type="email" hint="ใช้สำหรับรับผลการสมัคร" />
        </Stack>
        <Stack>
          <Label htmlFor="in-id13" required>
            mask=&quot;id13&quot;
          </Label>
          <Input
            id="in-id13"
            mask="id13"
            placeholder="x-xxxx-xxxxx-xx-x"
            value={id13}
            onChange={(e) => setId13(e.target.value)}
          />
          <HelperText>ค่าที่ตัดขีดแล้ว: {unmask(id13) || "-"}</HelperText>
        </Stack>
        <Stack>
          <Label htmlFor="in-phone" required>
            mask=&quot;phone&quot;
          </Label>
          <Input
            id="in-phone"
            mask="phone"
            placeholder="0xx-xxx-xxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <HelperText>ค่าที่ตัดขีดแล้ว: {unmask(phone) || "-"}</HelperText>
        </Stack>
      </div>
    </Section>
  );
}

function SelectSection() {
  const [province, setProvince] = useState("");
  return (
    <Section id="select" title="Select">
      <div className="grid gap-6 md:grid-cols-2">
        <Stack>
          <Label htmlFor="sel-default">default (placeholder ++เลือก++)</Label>
          <Select id="sel-default" options={RELIGIONS} />
        </Stack>
        <Stack>
          <Label htmlFor="sel-search" required>
            searchable (จังหวัด)
          </Label>
          <Select
            id="sel-search"
            searchable
            options={PROVINCES}
            value={province}
            onChange={setProvince}
          />
          <HelperText>ค่าที่เลือก: {province || "-"}</HelperText>
        </Stack>
        <Stack>
          <Label htmlFor="sel-error" required>
            error (string)
          </Label>
          <Select id="sel-error" options={RELIGIONS} error="กรุณาเลือกข้อมูล" />
        </Stack>
        <Stack>
          <Label htmlFor="sel-disabled">disabled</Label>
          <Select id="sel-disabled" options={RELIGIONS} defaultValue="พุทธ" disabled />
        </Stack>
      </div>
    </Section>
  );
}

function DatePickerSection() {
  const [birth, setBirth] = useState("2019-03-05");
  return (
    <Section id="datepicker" title="DatePicker">
      <div className="grid gap-6 md:grid-cols-2">
        <Stack>
          <Label htmlFor="dp-birth" id="dp-birth-label" required>
            วันเกิด
          </Label>
          <DatePicker
            id="dp-birth"
            aria-labelledby="dp-birth-label"
            value={birth}
            onChange={setBirth}
            minYear={2010}
          />
          <HelperText>
            ISO (ค.ศ.): {birth || "(เลือกไม่ครบ)"} · แสดง: {formatThaiDate(birth) || "-"}
          </HelperText>
        </Stack>
        <Stack>
          <Label htmlFor="dp-error" id="dp-error-label" required>
            error
          </Label>
          <DatePicker id="dp-error" aria-labelledby="dp-error-label" error="กรุณาเลือกวัน เดือน และปี" />
        </Stack>
      </div>
    </Section>
  );
}

function RadioSection() {
  const [gender, setGender] = useState("");
  const options = [
    { value: "male", label: "ชาย" },
    { value: "female", label: "หญิง" },
    { value: "other", label: "ไม่ระบุ", disabled: true },
  ];
  return (
    <Section id="radio" title="Radio · RadioGroup">
      <Demo label='layout="inline" (จอ < 768px เป็นแนวตั้งอัตโนมัติ)'>
        <RadioGroup aria-label="เพศ" options={options} value={gender} onChange={setGender} />
      </Demo>
      <Demo label='layout="stacked"'>
        <RadioGroup aria-label="เพศ (stacked)" layout="stacked" options={options} defaultValue="female" />
      </Demo>
      <Demo label="error / disabled">
        <RadioGroup aria-label="เพศ (error)" options={options} error="กรุณาเลือกข้อมูล" />
        <RadioGroup aria-label="เพศ (disabled)" options={options} defaultValue="male" disabled />
      </Demo>
      <Demo label='variant="boxed" (Figma S09 · มือถือเรียงแนวตั้งเต็มความกว้าง) · default / error'>
        <RadioGroup aria-label="ประเภทนักเรียน" variant="boxed" options={options} defaultValue="female" />
        <RadioGroup aria-label="ประเภทนักเรียน (error)" variant="boxed" options={options} error="กรุณาเลือกข้อมูล" />
      </Demo>
    </Section>
  );
}

function CheckboxSection() {
  const [agree, setAgree] = useState(false);
  const [active, setActive] = useState(true);
  return (
    <Section id="checkbox" title="Checkbox · Switch">
      <Demo label="Checkbox: default / checked / error / disabled">
        <Checkbox label="ยอมรับเงื่อนไข" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <Checkbox label="เลือกแล้ว" defaultChecked />
        <Checkbox label="ยืนยันข้อมูลถูกต้อง" error="กรุณายืนยันเพื่อดำเนินการต่อ" />
        <Checkbox label="ปิดใช้งาน" disabled defaultChecked />
      </Demo>
      <Demo label="Switch: on / off / disabled">
        <Switch label={active ? "เปิดใช้งาน" : "ปิดใช้งาน"} checked={active} onChange={setActive} />
        <Switch aria-label="ปิดอยู่" checked={false} />
        <Switch label="disabled (on)" checked disabled />
        <Switch label="disabled (off)" checked={false} disabled />
      </Demo>
    </Section>
  );
}

function BadgeSection() {
  const tones = ["neutral", "muted", "primary", "success", "warning", "danger"] as const;
  return (
    <Section id="badge" title="Badge · StatusBadge">
      <Demo label="tone">
        {tones.map((t) => (
          <Badge key={t} tone={t}>
            {t}
          </Badge>
        ))}
        <Badge tone="danger" icon="alert-circle">
          บังคับ
        </Badge>
      </Demo>
      <Demo label='dot={false} size="sm" (ป้ายในโมดัล S01b)'>
        <Badge tone="primary" size="sm" dot={false}>
          ไฟล์ตัวอย่าง · รอไฟล์จริงจากโรงเรียน
        </Badge>
      </Demo>
      <Demo label="StatusBadge (สถานะ CMS)">
        {(Object.keys(STATUS_META) as Status[]).map((s) => (
          <div key={s} className="flex flex-col items-start gap-1">
            <StatusBadge status={s} />
            <span className="text-caption text-text-muted">{s}</span>
          </div>
        ))}
      </Demo>
    </Section>
  );
}

function AlertSection() {
  return (
    <Section id="alert" title="Alert">
      <Alert type="info" title="ข้อมูล">
        กรุณาเตรียมเอกสารให้ครบก่อนเริ่มกรอกใบสมัคร
      </Alert>
      <Alert type="warning" title="ใกล้ปิดรับสมัคร">
        ปิดรับสมัครวันที่ 31 มกราคม 2570
      </Alert>
      <Alert type="error" title="บันทึกไม่สำเร็จ">
        กรุณาตรวจสอบข้อมูลที่มีเครื่องหมาย * ให้ครบ
      </Alert>
      <Alert type="success" title="ส่งใบสมัครเรียบร้อย" />
    </Section>
  );
}

function TabsSection() {
  const [tab, setTab] = useState("all");
  const items = [
    { value: "all", label: "ทั้งหมด", count: 120, panelId: "tab-panel" },
    { value: "pending", label: "รอตรวจสลิป", count: 8, panelId: "tab-panel" },
    { value: "approved", label: "ตรวจแล้ว", count: 112, panelId: "tab-panel" },
    { value: "locked", label: "ปิดใช้งาน", disabled: true },
  ];
  return (
    <Section id="tabs" title="Tabs">
      <Tabs aria-label="สถานะใบสมัคร" items={items} value={tab} onChange={setTab} />
      <div id="tab-panel" role="tabpanel" className="text-secondary text-text-muted">
        แท็บที่เลือก: {tab}
      </div>
    </Section>
  );
}

function SkeletonSection() {
  return (
    <Section id="skeleton" title="Skeleton">
      <div className="grid gap-6 md:grid-cols-3">
        <Demo label='type="line"'>
          <Skeleton />
        </Demo>
        <Demo label='type="field"'>
          <Skeleton type="field" className="w-full" />
        </Demo>
        <Demo label='type="card"'>
          <Skeleton type="card" className="w-full" />
        </Demo>
      </div>
    </Section>
  );
}

function KeepWordsSection() {
  const text = "แบบฟอร์มสมัครเข้าเรียน ปีการศึกษา 2570";
  return (
    <Section id="keepwords" title="KeepWords">
      <Demo label="กรอบแคบ: ปกติ (อาจตัดกลางคำ) เทียบกับ KeepWords (ตัดเฉพาะตรงช่องว่าง)">
        <p className="w-40 border border-dashed border-border p-2 text-h3">{text}</p>
        <p className="w-40 border border-dashed border-border p-2 text-h3">
          <KeepWords>{text}</KeepWords>
        </p>
      </Demo>
    </Section>
  );
}

function FileUploadSection() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const uploaded: UploadedFile = { name: "สำเนาทะเบียนบ้าน.pdf", url: "#fileupload", size: 834_000 };

  const simulate = (f: File | null) => {
    setFile(f);
    if (!f) return;
    setProgress(0);
    let p = 0;
    const timer = setInterval(() => {
      p += 20;
      setProgress(p);
      if (p >= 100) {
        clearInterval(timer);
        setProgress(undefined);
      }
    }, 300);
  };

  return (
    <Section id="fileupload" title="FileUpload">
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="empty → uploading (จำลอง) → success · ลากไฟล์มาวางเพื่อดู dragover">
          <FileUpload label="สำเนาสูติบัตร" value={file} onChange={simulate} progress={progress} />
        </Demo>
        <Demo label="success (ไฟล์ที่อัปโหลดไว้แล้ว {name, url})">
          <FileUpload label="สำเนาทะเบียนบ้าน" value={uploaded} />
        </Demo>
        <Demo label="error (จาก props)">
          <FileUpload label="รูปถ่าย" accept=".jpg,.jpeg,.png" maxSizeMB={2} error="กรุณาแนบไฟล์" />
        </Demo>
        <Demo label="disabled">
          <FileUpload label="ใบรับรองผลการเรียน" disabled />
        </Demo>
      </div>
    </Section>
  );
}

function ModalSection() {
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState<"default" | "danger" | null>(null);
  const [saving, setSaving] = useState(false);

  const doConfirm = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      const danger = confirm === "danger";
      setConfirm(null);
      toast.show({
        type: "success",
        message: danger ? "ปิดการใช้งานผู้ใช้แล้ว" : "บันทึกข้อมูลเรียบร้อย",
      });
    }, 1200);
  };

  return (
    <Section id="modal" title="Modal · ConfirmModal · Toast">
      <Demo label="Modal">
        <Button variant="secondary" onClick={() => setModal(true)}>
          เปิด Modal
        </Button>
      </Demo>
      <Demo label="ConfirmModal: default (ฟอร์ม) / danger (CMS)">
        <Button onClick={() => setConfirm("default")}>ยืนยันบันทึก</Button>
        <Button variant="danger" iconLeft="lock" onClick={() => setConfirm("danger")}>
          ปิดการใช้งานผู้ใช้
        </Button>
      </Demo>
      <Demo label="Toast (หายเองใน 4 วินาที)">
        <Button variant="secondary" iconLeft="check-circle" onClick={() => toast.show({ type: "success", message: "บันทึกข้อมูลเรียบร้อย" })}>
          success
        </Button>
        <Button variant="secondary" iconLeft="x-circle" onClick={() => toast.show({ type: "error", message: "บันทึกไม่สำเร็จ กรุณาลองใหม่" })}>
          error
        </Button>
      </Demo>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="รายละเอียดใบสมัคร"
        eyebrow={
          <Badge tone="primary" size="sm" dot={false}>
            eyebrow: เนื้อหาเหนือหัวข้อ
          </Badge>
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(false)}>
              ปิด
            </Button>
            <Button iconLeft="download">ดาวน์โหลด PDF</Button>
          </>
        }
      >
        <p>กด Esc, ปุ่ม X หรือคลิกพื้นหลังเพื่อปิด · โฟกัสวนอยู่ในโมดัล</p>
      </Modal>

      <ConfirmModal
        open={confirm !== null}
        variant={confirm === "danger" ? "danger" : "default"}
        title={confirm === "danger" ? "ปิดการใช้งานผู้ใช้นี้?" : "ยืนยันบันทึกข้อมูล?"}
        description={
          confirm === "danger"
            ? "ผู้ใช้จะเข้าสู่ระบบไม่ได้จนกว่าจะเปิดใช้งานอีกครั้ง"
            : "ตรวจสอบข้อมูลให้ถูกต้องก่อนบันทึก"
        }
        confirmLabel={confirm === "danger" ? "ปิดการใช้งาน" : "บันทึก"}
        loading={saving}
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
    </Section>
  );
}

function StepperSection() {
  const labels = ["ข้อมูลทั่วไป", "ข้อมูลนักเรียน", "ข้อมูลบิดา มารดา และผู้ปกครอง", "ข้อมูลอื่นๆ"];
  const [current, setCurrent] = useState(1);
  const steps = labels.map((label, i) => ({ label, href: i < current ? "#stepper" : undefined }));
  return (
    <Section id="stepper" title="Stepper">
      <Demo label={`current = ${current} (-1 = ยังไม่เริ่ม · 4 = ครบทุกขั้น) · ขั้นที่ผ่านแล้วกดได้เมื่อส่ง href · มือถือเป็นแถบความคืบหน้า`}>
        <div className="flex w-full flex-col gap-3">
          <Stepper steps={steps} current={current} idleLabel="ก่อนเริ่ม · เตรียมเอกสาร" aria-label="ขั้นตอนการสมัคร" />
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setCurrent((c) => Math.max(-1, c - 1))}>
              ย้อน
            </Button>
            <Button variant="secondary" onClick={() => setCurrent((c) => Math.min(steps.length, c + 1))}>
              ถัดไป
            </Button>
          </div>
        </div>
      </Demo>
    </Section>
  );
}

function FooterActionBarSection() {
  return (
    <Section id="footer-bar" title="FooterActionBar">
      {(["idle", "saving", "saved", "error"] as const).map((status) => (
        <Demo key={status} label={`draftStatus="${status}"`}>
          <FooterActionBar fixedOnMobile={false} className="w-full" onBack={() => {}} onNext={() => {}} nextLabel="บันทึกข้อมูล" draftStatus={status} />
        </Demo>
      ))}
      <Demo label="nextLoading">
        <FooterActionBar fixedOnMobile={false} className="w-full" onBack={() => {}} onNext={() => {}} nextLabel="บันทึกข้อมูล" nextLoading />
      </Demo>
    </Section>
  );
}

function LayoutsSection() {
  return (
    <Section id="layouts" title="Layouts">
      <p className="text-secondary text-text-muted">
        มือถือ: FooterActionBar ติดล่างจอ (ตัวอย่างในหน้านี้ใช้ fixedOnMobile=false) · PageHeader ซ่อนข้อความขวาและ breadcrumb
      </p>
      <Demo label="PageHeader (แถบชมพู + breadcrumb)">
        <div className="w-full">
          <PageHeader
            name="โรงเรียนเจี้ยนหัว"
            subName="Jianhua School"
            logoSrc="/images/logo.png"
            homeHref="/dev/ui"
            tagline="รับสมัครนักเรียนใหม่ ปีการศึกษา 2570"
            breadcrumb={[{ label: "หน้าหลัก", href: "/dev/ui" }, { label: "แบบฟอร์มสมัครเข้าเรียน" }]}
          />
        </div>
      </Demo>
      <Demo label="HeroBanner (ภาพแยก desktop / มือถือ)">
        <HeroBanner
          alt="เปิดรับสมัครนักเรียนใหม่ ปีการศึกษา 2570"
          desktop={{ src: "/images/hero-2570.jpg", width: 1440, height: 226 }}
          mobile={{ src: "/images/hero-2570-mobile.jpg", width: 390, height: 182 }}
        />
      </Demo>
      <Demo label="PageTitle (กึ่งกลาง · เส้นสั้นสี primary)">
        <div className="w-full bg-bg">
          <PageTitle title="แบบฟอร์มสมัครเข้าเรียน ปีการศึกษา 2570" subtitle="โรงเรียนเจี้ยนหัว · ระบบออนไลน์" />
        </div>
      </Demo>
      <Demo label="PageContainer + FormSheet (header = Stepper · footer = FooterActionBar)">
        <PageContainer className="bg-bg pb-0 md:px-0 md:pb-0">
          <FormSheet
            header={
              <Stepper
                steps={[{ label: "ข้อมูลทั่วไป" }, { label: "ข้อมูลนักเรียน" }, { label: "ข้อมูลบิดา มารดา และผู้ปกครอง" }, { label: "ข้อมูลอื่นๆ" }]}
                current={-1}
                idleLabel="ก่อนเริ่ม · เตรียมเอกสาร"
              />
            }
            title="เตรียมไฟล์ก่อนกรอกใบสมัคร"
            description="เพื่อความสะดวกในการกรอกใบสมัครลงทะเบียนรักษาสิทธิ์ รบกวนให้ผู้ปกครองเตรียมไฟล์"
            footer={<FooterActionBar fixedOnMobile={false} backHref="/dev/ui" nextHref="/dev/ui" draftStatus="saved" />}
          >
            <ul className="pt-2 pb-4">
              <DocChecklistItem title="ไฟล์รูปชุดนักเรียนขนาด 1 นิ้ว 1 รูป" tag="required" />
              <DocChecklistItem title="ไฟล์สำเนาหลักฐานการเปลี่ยนชื่อ - นามสกุล" tag="optional" />
            </ul>
            <FormRow label="ตัวอย่าง FormRow" divider={false}>
              {(p) => <Input {...p} readOnly value="3 ธันวาคม 2569" />}
            </FormRow>
          </FormSheet>
        </PageContainer>
      </Demo>
      <Demo label="SiteFooter">
        <div className="w-full">
          <SiteFooter
            brand="โรงเรียนเจี้ยนหัว · Jianhua School"
            items={[
              { label: "สอบถามการรับสมัคร 034-900129", href: "tel:034900129" },
              { label: "www.jianhua.ac.th", href: "https://www.jianhua.ac.th", external: true },
            ]}
          />
        </div>
      </Demo>
    </Section>
  );
}

function ReviewDoneSection() {
  return (
    <Section id="review-done" title="ReviewSection · ReviewList · Panel · CopyButton · ResultState">
      <Demo label="ReviewSection (accordion + ลิงก์แก้ไข) · ReviewList ค่าว่างแสดง “–”">
        <div className="w-full">
          <ReviewSection title="ข้อมูลนักเรียน" editHref="#review-done">
            <ReviewList
              heading="ข้อมูลส่วนตัว"
              items={[
                { label: "ชื่อ-นามสกุล", value: "เด็กชายสมชาย ใจดี" },
                { label: "วันเกิด", value: formatThaiDate("2015-05-12") },
                { label: "เลขบัตรประชาชน", value: "1-1037-02071-56-1" },
                { label: "ชื่อเล่น", value: "" },
              ]}
            />
          </ReviewSection>
          <ReviewSection title="ปิดไว้ตอนเริ่ม (defaultOpen={false})" defaultOpen={false}>
            <ReviewList items={[{ label: "ไฟล์แนบ", value: "สำเนาทะเบียนบ้าน.pdf" }]} />
          </ReviewSection>
        </div>
      </Demo>
      <Demo label="Panel (กล่องข้อความพื้นเทา)">
        <Panel>ข้าพเจ้ายินยอมให้บุตรหลานปฏิบัติตามระเบียบของโรงเรียนทุกประการ</Panel>
      </Demo>
      <Demo label="CopyButton (คัดลอกแล้วแสดง Toast)">
        <div className="flex flex-wrap gap-3">
          <CopyButton text="APP-2570-000123" />
          <CopyButton text="123-4-56789-0" variant="ghost" label="คัดลอกเลขบัญชี" />
        </div>
      </Demo>
      <Demo label='ResultState tone="success" / "danger"'>
        <div className="grid w-full gap-6 md:grid-cols-2">
          <ResultState title="เสร็จเรียบร้อย" description="บันทึกข้อมูลการสมัครแล้ว">
            <Button iconLeft="download">ดาวน์โหลดไฟล์ PDF</Button>
          </ResultState>
          <ResultState tone="danger" icon="alert-circle" title="ไม่พบใบสมัคร" description="กรุณาเริ่มสมัครใหม่" />
        </div>
      </Demo>
    </Section>
  );
}

function CmsSection() {
  const [loading, setLoading] = useState(false);
  const brand = { name: "โรงเรียนเจี้ยนหัว", subName: "Jianhua School", logoSrc: "/images/logo.png" };
  return (
    <Section id="cms" title="CMS: CmsSidebar · CmsTopBar · CmsPageHeading · CmsBrand (desktop)">
      <Demo label="CmsBrand (หน้าเข้าสู่ระบบ)">
        <CmsBrand {...brand} className="px-5 py-3 rounded-button" />
      </Demo>
      <Demo label="CmsSidebar + CmsTopBar + CmsPageHeading · ตัวเลขบนเมนู · กดออกจากระบบดู loading · ผู้ใช้กำลังโหลด = Skeleton">
        <div className="flex h-150 w-full overflow-hidden border border-border">
          <CmsSidebar
            brand={{ ...brand, href: "#cms" }}
            caption="ระบบรับสมัคร · หลังบ้าน"
            groups={[
              {
                label: "งานประจำ",
                items: [
                  { href: "#cms", label: "ภาพรวม", icon: "dashboard", active: true },
                  { href: "#cms-1", label: "ใบสมัคร", icon: "inbox" },
                  { href: "#cms-2", label: "ตรวจสลิป", icon: "receipt", count: 12, countLabel: "รอตรวจ" },
                  { href: "#cms-3", label: "รับมอบตัว", icon: "clipboard-check", count: 5, countLabel: "รอรับมอบตัว" },
                ],
              },
              {
                label: "ตั้งค่าระบบ",
                items: [
                  { href: "#cms-4", label: "รอบรับสมัคร", icon: "layers" },
                  { href: "#cms-5", label: "ผู้ใช้หลังบ้าน", icon: "users" },
                ],
              },
            ]}
            user={{ name: "สมใจ ใจดี", roleLabel: "ผู้ดูแลระบบ" }}
            onLogout={() => setLoading((v) => !v)}
            logoutLoading={loading}
          />
          <div className="flex min-w-0 flex-1 flex-col bg-bg">
            <CmsTopBar
              breadcrumb={[{ label: "ใบสมัคร", href: "#cms" }, { label: "JH2570-000128" }]}
              actions={
                <>
                  <div className="w-56">
                    <Select
                      aria-label="เลือกปีการศึกษา"
                      iconLeft="calendar"
                      options={[{ value: "2570", label: "ปีการศึกษา 2570" }, { value: "2569", label: "ปีการศึกษา 2569" }]}
                      defaultValue="2570"
                    />
                  </div>
                  <StatusBadge status="round-open" />
                </>
              }
            />
            <div className="flex flex-col gap-6 p-module">
              <CmsPageHeading
                title="ใบสมัคร"
                description="ใบสมัครทั้งหมดของรอบปีการศึกษา 2570"
                actions={<Button variant="secondary" iconLeft="download">Export Excel</Button>}
              />
            </div>
          </div>
        </div>
      </Demo>
    </Section>
  );
}


type DemoRow = { id: string; no: string; name: string; grade: string; date: string; status: Status };

const DEMO_ROWS: DemoRow[] = [
  { id: "1", no: "JH2570-000128", name: "เด็กหญิง กานต์ธิดา ศรีสุข", grade: "ประถมศึกษาปีที่ 1", date: "4 ธ.ค. 2569 · 09:12", status: "slip-pending" },
  { id: "2", no: "JH2570-000127", name: "เด็กชาย ธนกร วงศ์ไทย", grade: "อนุบาล 1", date: "4 ธ.ค. 2569 · 08:40", status: "slip-pending" },
  { id: "3", no: "JH2570-000126", name: "เด็กหญิง พิมพ์ชนก แซ่ลี้", grade: "มัธยมศึกษาปีที่ 1", date: "3 ธ.ค. 2569 · 20:05", status: "slip-approved" },
];

const DEMO_COLUMNS: DataTableColumn<DemoRow>[] = [
  { key: "no", header: "เลขที่ใบสมัคร", width: "w-42", variant: "link", href: () => "#cms-data", render: (r) => r.no },
  { key: "name", header: "ชื่อนักเรียน", variant: "strong", render: (r) => r.name },
  { key: "grade", header: "ระดับชั้น", render: (r) => r.grade },
  { key: "date", header: "วันที่สมัคร", variant: "muted", render: (r) => r.date },
  { key: "status", header: "สถานะ", render: (r) => <StatusBadge status={r.status} /> },
  { key: "view", srHeader: "ดู", align: "end", render: (r) => <IconButton icon="eye" label={`ดูใบสมัคร ${r.no}`} href="#cms-data" /> },
];

function CmsDataSection() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [tableLoading, setTableLoading] = useState(false);
  return (
    <Section id="cms-data" title="CMS: StatCard · Card · DataTable · Pagination · FilterBar · DetailRow · Timeline · EmptyState · FileListItem · IconButton">
      <Demo label="StatCard (ปกติ · loading)">
        <div className="grid w-full grid-cols-2 gap-6 xl:grid-cols-4">
          <StatCard label="ใบสมัครทั้งหมด" value={128} meta="+8 ใบใน 7 วันล่าสุด" />
          <StatCard label="รอตรวจสลิป" value={12} meta="เก่าสุดรอ 2 วัน" />
          <StatCard label="สลิปไม่ผ่าน" value={3} meta="รอผู้ปกครองแนบสลิปใหม่" />
          <StatCard label="มอบตัวครบ" loading />
        </div>
      </Demo>
      <Demo label="FilterBar (Input iconLeft + Select ที่มีตัวเลือก &quot;ทั้งหมด&quot;)">
        <FilterBar
          className="w-full"
          search={{ value: q, onChange: setQ, placeholder: "ค้นหาชื่อ เลขที่ใบสมัคร หรือเลข 13 หลัก", label: "ค้นหาใบสมัคร" }}
          filters={[
            {
              key: "status",
              label: "สถานะ",
              allLabel: "ทุกสถานะ",
              options: (["submitted", "slip-pending", "slip-approved"] as const).map((s) => ({ value: s, label: STATUS_META[s].label })),
              value: status,
            },
          ]}
          onFilterChange={(_, value) => setStatus(value)}
        />
      </Demo>
      <Demo label="Card + DataTable (คลิกแถว = onRowClick) + Pagination · ปุ่ม loading สลับโครงร่าง">
        <div className="flex w-full flex-col gap-3">
          <Button variant="secondary" onClick={() => setTableLoading((v) => !v)}>
            สลับ loading
          </Button>
          <Card title="ใบสมัครล่าสุด" actions={<a href="#cms-data" className="text-label text-primary-text">ดูทั้งหมด</a>}>
            <DataTable
              caption="ตัวอย่างตารางใบสมัคร"
              columns={DEMO_COLUMNS}
              rows={DEMO_ROWS}
              rowKey={(r) => r.id}
              loading={tableLoading}
              onRowClick={(r) => toast.show({ type: "success", message: `เปิด ${r.no}` })}
            />
            <Pagination className="border-t border-border" page={page} pageSize={20} total={128} onPageChange={setPage} />
          </Card>
        </div>
      </Demo>
      <Demo label="DataTable ไม่มีข้อมูล + EmptyState (ค้นหาไม่เจอ · ยังไม่มีข้อมูล)">
        <div className="grid w-full gap-6 xl:grid-cols-2">
          <Card>
            <DataTable
              columns={DEMO_COLUMNS}
              rows={[]}
              rowKey={(r) => r.id}
              empty={<EmptyState icon="search" title="ไม่พบใบสมัคร" text="ลองเปลี่ยนคำค้นหาหรือตัวกรอง" action={{ label: "ล้างตัวกรอง", onClick: () => {} }} />}
            />
          </Card>
          <Card>
            <EmptyState title="ยังไม่มีใบสมัคร" text="เมื่อผู้ปกครองส่งใบสมัคร รายการจะแสดงที่นี่" />
          </Card>
        </div>
      </Demo>
      <Demo label="Card + DetailList/DetailRow (ค่าว่าง = —) · Card สถานะ + Timeline (done · current · rejected)">
        <div className="flex w-full flex-col gap-6 xl:flex-row xl:items-start">
          <Card title="ขั้นที่ 2 · ข้อมูลนักเรียน" className="flex-1">
            <DetailList>
              <DetailRow label="ชื่อ-นามสกุล" value="เด็กชาย สมชาย ใจดี" />
              <DetailRow label="เลขประจำตัวประชาชน" value="1-1037-00123-45-6" />
              <DetailRow label="โรคประจำตัว" value="" />
            </DetailList>
          </Card>
          <Card title="สถานะ" actions={<StatusBadge status="slip-pending" />} className="xl:w-cms-aside">
            <Timeline className="p-5">
              <TimelineItem state="done" title="ส่งใบสมัครแล้ว" meta="3 ธ.ค. 2569 · 14:20 · ผู้ปกครอง" />
              <TimelineItem state="done" title="แนบสลิปแล้ว" meta="3 ธ.ค. 2569 · 14:26 · ผู้ปกครอง" />
              <TimelineItem state="current" title="รอตรวจสลิป" meta="รอเจ้าหน้าที่ตรวจ" />
            </Timeline>
            <Timeline className="border-t border-border p-5">
              <TimelineItem state="done" title="แนบสลิปแล้ว" meta="3 ธ.ค. 2569 · 14:26 · ผู้ปกครอง" />
              <TimelineItem state="rejected" title="สลิปไม่ผ่าน" meta="4 ธ.ค. 2569 · 10:02 · สมใจ ใจดี" note="ยอดเงินในสลิปไม่ตรงกับค่าสมัคร" />
            </Timeline>
          </Card>
        </div>
      </Demo>
      <Demo label="FileListItem (ดู · ดาวน์โหลด) · IconButton">
        <Card title="ไฟล์แนบ (2)" className="w-full">
          <ul className="px-5 py-1">
            <FileListItem name="สลิปโอนเงิน.jpg" meta="JPG · 820 KB · การชำระเงิน" url="/images/logo.png" downloadable />
            <FileListItem name="สำเนาสูติบัตร.pdf" meta="PDF · 1.1 MB · ขั้นที่ 2" url="/mock/admission-2570.pdf" />
          </ul>
        </Card>
        <IconButton icon="more" label="เพิ่มเติม" onClick={() => toast.show({ type: "success", message: "กดปุ่มไอคอน" })} />
        <IconButton icon="trash" label="ลบ" disabled />
      </Demo>
    </Section>
  );
}
