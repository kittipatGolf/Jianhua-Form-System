import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDot,
  CircleX,
  ClipboardCheck,
  Copy,
  Download,
  Ellipsis,
  Eye,
  File,
  Funnel,
  GitBranch,
  GripVertical,
  Hash,
  History,
  Image,
  Inbox,
  Info,
  Layers,
  LayoutDashboard,
  ListChecks,
  List,
  LoaderCircle,
  Lock,
  LogOut,
  MapPin,
  Pen,
  Phone,
  Plus,
  Receipt,
  Search,
  Send,
  SlidersHorizontal,
  SquareCheck,
  Trash2,
  Type,
  Upload,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { SVGProps } from "react";
import { cx } from "@/lib/cx";

/** ชื่อไอคอนที่ระบบใช้ → ไอคอนของ lucide-react */
const ICONS = {
  "chevron-down": ChevronDown,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  check: Check,
  upload: Upload,
  file: File,
  x: X,
  copy: Copy,
  "alert-circle": CircleAlert,
  info: Info,
  "check-circle": CircleCheck,
  "circle-dot": CircleDot,
  "square-check": SquareCheck,
  loader: LoaderCircle,
  calendar: Calendar,
  search: Search,
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  image: Image,
  pen: Pen,
  user: User,
  dashboard: LayoutDashboard,
  inbox: Inbox,
  receipt: Receipt,
  "clipboard-check": ClipboardCheck,
  layers: Layers,
  sliders: SlidersHorizontal,
  "list-checks": ListChecks,
  users: Users,
  "log-out": LogOut,
  filter: Funnel,
  download: Download,
  plus: Plus,
  grip: GripVertical,
  eye: Eye,
  lock: Lock,
  trash: Trash2,
  more: Ellipsis,
  "x-circle": CircleX,
  send: Send,
  history: History,
  phone: Phone,
  "map-pin": MapPin,
  "git-branch": GitBranch,
  hash: Hash,
  list: List,
  type: Type,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export const iconNames = Object.keys(ICONS) as IconName[];

/** ขนาดจาก token: sm 16px · md 20px · lg 24px */
export type IconSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<IconSize, string> = {
  sm: "size-icon-sm",
  md: "size-icon-md",
  lg: "size-icon-lg",
};

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "name"> & {
  /** ชื่อไอคอน เช่น "chevron-down", "alert-circle" */
  name: IconName;
  /** ขนาดจาก token ("md" = 20px ตั้งต้น) หรือตัวเลข px ถ้าต้องการขนาดพิเศษ */
  size?: IconSize | number;
  /** ความหนาเส้น (ตั้งต้น 2) */
  strokeWidth?: number;
  /**
   * ข้อความอธิบายไอคอนสำหรับ screen reader
   * ไม่ส่ง = ไอคอนตกแต่ง (aria-hidden) ซึ่งเป็นกรณีส่วนใหญ่เพราะมีข้อความกำกับอยู่แล้ว
   */
  label?: string;
};

/** ไอคอนของระบบ: ห่อ lucide-react ให้เลือกได้เฉพาะชุดที่ออกแบบไว้ สีตาม currentColor */
export function Icon({
  name,
  size = "md",
  strokeWidth = 2,
  label,
  className,
  ...rest
}: IconProps) {
  const Svg = ICONS[name];
  const tokenSize = typeof size === "string";
  return (
    <Svg
      {...rest}
      {...(tokenSize ? {} : { size })}
      strokeWidth={strokeWidth}
      className={cx("shrink-0", tokenSize && SIZE_CLASS[size], className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
    />
  );
}
