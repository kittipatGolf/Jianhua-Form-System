/** แปลงสถานะใบสมัครเป็นข้อมูลสำหรับเฟรม S21a–f (ไม่มี DOM และไม่มี side effect) */
import { formatPersonName } from "../lib/format.js";
import { content } from "../content.js";

const { frames, steps } = content.status;

const item = (title, text, tone, description) => ({
  title,
  description,
  badge: { text, tone },
});

const result = ({ frame, copy, tones, alert, action }) => ({
  frame,
  items: [
    item(steps.registration, copy.registration, tones.registration),
    item(steps.payment, copy.payment, tones.payment, copy.paymentDescription),
    item(steps.handover, copy.handover, tones.handover, copy.handoverDescription),
  ],
  alert,
  action,
});

const FRAME_BUILDERS = {
  submitted: () =>
    result({
      frame: "S21a",
      copy: frames.submitted,
      tones: { registration: "success", payment: "warning", handover: "neutral" },
      alert: { type: "warning", text: frames.submitted.alertText },
      action: { type: "payment", text: frames.submitted.action },
    }),
  "slip-pending": () =>
    result({
      frame: "S21b",
      copy: frames.pending,
      tones: { registration: "primary", payment: "primary", handover: "neutral" },
      alert: { type: "info", text: frames.pending.alertText },
    }),
  "slip-rejected": () =>
    result({
      frame: "S21c",
      copy: frames.rejected,
      tones: { registration: "primary", payment: "danger", handover: "neutral" },
      alert: { type: "error", title: frames.rejected.alertTitle, text: frames.rejected.alertText },
      action: { type: "payment", text: frames.rejected.action },
    }),
  "contact-school": () =>
    result({
      frame: "S21d",
      copy: frames.contact,
      tones: { registration: "warning", payment: "neutral", handover: "neutral" },
      alert: {
        type: "warning",
        title: frames.contact.alertTitle,
        text: frames.contact.alertText(content.site.contactPhone),
      },
    }),
  "slip-approved": () =>
    result({
      frame: "S21e",
      copy: frames.approved,
      tones: { registration: "success", payment: "success", handover: "primary" },
      alert: { type: "success", text: frames.approved.alertText },
      action: { type: "agreement", text: frames.approved.action },
    }),
  "handover-done": () =>
    result({
      frame: "S21f",
      copy: frames.done,
      tones: { registration: "success", payment: "success", handover: "success" },
      action: { type: "print", text: frames.done.action },
    }),
};

/** agreement มีน้ำหนักมากกว่าสถานะ เพราะหมายถึงมอบตัวเสร็จแล้ว */
export function applicationStatusFrame(application) {
  const status = application?.agreement ? "handover-done" : application?.status;
  const build = FRAME_BUILDERS[status] ?? FRAME_BUILDERS["contact-school"];
  return {
    studentName: formatPersonName(application?.form?.student?.name),
    ...build(),
  };
}
