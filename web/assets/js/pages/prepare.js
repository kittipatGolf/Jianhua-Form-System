/** S02 เตรียมไฟล์ก่อนกรอกใบสมัคร */
import { applyStepper } from "../apply/header.js";
import { startApplyPage } from "../apply/session.js";
import { stepHref } from "../apply/steps.js";
import { content } from "../content.js";
import { docItem } from "../../components/form/doc-checklist-item/doc-checklist-item.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h } from "../lib/dom.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { getCurrentRound } from "../api/index.js";

const { prepare } = content.apply;

initLayout();
const session = startApplyPage("prepare");
const round = await getCurrentRound().catch(() => null);
const documents = round?.documents?.length
  ? round.documents.map((title) => typeof title === "string" ? { title, tag: "required" } : title)
  : prepare.documents;

const bar = footerActionBar({ backHref: "/", nextHref: stepHref("general"), draftStatus: session.draftStatus });
session.onDraftStatus(bar.setDraftStatus);

const sheet = formSheet({
  header: applyStepper(-1),
  title: prepare.title,
  description: prepare.description,
  body: h("ul", { class: "doc-list" }, documents.map((doc) => docItem(doc))),
  footer: bar.el,
});
document.getElementById("app").append(sheet.el);
