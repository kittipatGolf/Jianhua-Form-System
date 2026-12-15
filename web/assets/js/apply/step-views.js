/**
 * เนื้อหาของ 4 ขั้นในฟอร์มสมัคร (S03 ข้อมูลทั่วไป · S04 นักเรียน · S05 บิดา มารดา ผู้ปกครอง · S09 อื่นๆ)
 * แต่ละตัวรับ store ของหน้า แล้วคืน element ที่ใส่ใน FormSheet ได้เลย
 */
import { content } from "../content.js";
import { formatThaiDate, formatAge, todayISO } from "../lib/date.js";
import { formRow } from "../../components/form/field/field.js";
import { sectionCard } from "../../components/form/section-card/section-card.js";
import { dateField, radioField, selectField, textField, uploadField, withOtherField } from "../form-engine/bind.js";
import { addressGroup, conditionalUpload, nameRow, originRow } from "../form-engine/groups.js";
import { alert } from "../../components/ui/alert/alert.js";
import { attr, h } from "../lib/dom.js";
import { createInput } from "../../components/ui/input/input.js";
import { createSelect } from "../../components/ui/select/select.js";
import { formOptions, onFormOptions } from "./options.js";
import { HAS_ID_CARD_LABELS, NAME_CHANGE_LABELS, STUDENT_TYPE_OPTIONS, TUITION_OPTIONS } from "./steps.js";
import { isDeceased, levelHasGrades } from "./validate.js";

/* ---------- S03 ข้อมูลทั่วไป ---------- */

/** วันที่สมัคร (ระบบใส่ให้) · ระดับชั้น → ชั้น */
export function generalStep(store, ready) {
  // วันที่สมัคร = วันนี้เสมอ (ตั้งหลังตอบเรื่องร่างแล้ว ไม่ให้ร่างเขียนทับ)
  ready.then((ok) => {
    if (!ok) return;
    const today = todayISO();
    if (store.get("general.applicationDate") !== today) store.set("general.applicationDate", today, { validate: false });
  });

  const dateRow = formRow({
    label: "วันที่สมัครเข้าเรียน",
    helper: content.apply.general.applicationDateHelper,
    control: (p) => createInput({ id: p.id, readOnly: true, describedBy: p.describedBy }),
  });
  store.watch(() => {
    const iso = store.get("general.applicationDate");
    dateRow.control.setValue(iso ? formatThaiDate(iso) : "");
  });

  let levels = [];
  const level = createSelect({
    id: "general-gradeLevel",
    placeholder: "++เลือก++ ระดับ",
    ariaRequired: true,
    onChange: (value) => {
      if (value === store.get("general.gradeLevel")) return;
      store.set("general.gradeLevel", value);
      // เปลี่ยนระดับ = ล้างชั้นที่เลือกไว้
      store.set("general.grade", "", { validate: false });
      store.clearErrors("general.grade");
    },
    onBlur: () => store.touch("general.gradeLevel"),
  });
  const grade = createSelect({
    id: "general-grade",
    ariaLabel: "ชั้นที่สมัคร",
    ariaRequired: true,
    placeholder: "++เลือก++ ชั้น",
    onChange: (value) => store.set("general.grade", value),
    onBlur: () => store.touch("general.grade"),
  });
  const gradeCell = h("div", {}, grade.el);
  const grid = h("div", { class: "grid-2" }, h("div", {}, level.el), gradeCell);

  const levelRow = formRow({
    id: "general-gradeLevel",
    label: "ระดับชั้นที่สมัคร",
    required: true,
    divider: false,
    control: {
      el: grid,
      setDescribedBy(ids) {
        level.setDescribedBy(ids);
        grade.setDescribedBy(ids);
      },
    },
  });

  const render = () => {
    const gradeLevel = store.get("general.gradeLevel") ?? "";
    level.setOptions(levels);
    level.setValue(gradeLevel);
    gradeCell.hidden = !(gradeLevel === "" || levelHasGrades(gradeLevel));
    grade.setDisabled(gradeLevel === "");
    grade.setOptions(levels.find((l) => l.value === gradeLevel)?.grades ?? []);
    grade.setValue(store.get("general.grade") ?? "");
    const levelError = store.error("general.gradeLevel");
    const gradeError = store.error("general.grade");
    level.setInvalid(Boolean(levelError));
    grade.setInvalid(Boolean(gradeError));
    levelRow.setError(levelError ?? gradeError);
  };
  onFormOptions((o) => {
    levels = o.gradeLevels ?? [];
    render();
  });
  store.watch(render);

  return [dateRow.el, levelRow.el];
}

/* ---------- S04 ข้อมูลนักเรียน ---------- */

/** ISO "YYYY-MM-DD" → Date เวลาเที่ยงคืนตามเวลาเครื่อง */
const localDate = (iso) => (iso ? new Date(`${iso}T00:00:00`) : undefined);

export function studentStep(store) {
  const ageRow = formRow({
    label: "อายุ",
    helper: "คำนวณจากวันเกิด",
    control: (p) => {
      const el = h("output", { id: p.id, "aria-live": "polite", class: "readonly-box" });
      return { el, setDescribedBy: (ids) => attr(el, "aria-describedby", ids) };
    },
  });
  store.watch(() => {
    const text = formatAge(store.get("student.birthDate"), localDate(store.get("general.applicationDate")));
    ageRow.control.el.textContent = text || "–";
  });

  return h(
    "div",
    { class: "step-body" },
    sectionCard({
      no: 1,
      title: "ข้อมูลส่วนตัว",
      children: [
        uploadField(store, "student.photo", { label: "รูปชุดนักเรียน 1 นิ้ว", kind: "photo1in" }).el,
        nameRow(store, "student.name", "student").el,
        dateField(store, "student.birthDate", { label: "วันเกิด" }).el,
        ageRow.el,
        selectField(store, "student.bloodType", { label: "กลุ่มเลือด", options: formOptions("bloodTypes") }).el,
        textField(store, "student.medicalConditions", {
          label: "โรคประจำตัว",
          required: false,
          helper: "ถ้าไม่มี เว้นว่างได้",
          divider: false,
        }).el,
      ],
    }),
    sectionCard({
      no: 2,
      title: "บัตรประชาชนและเอกสาร",
      children: [
        textField(store, "student.idCard", { label: "เลขประจำตัวประชาชน 13 หลัก", mask: "id13", placeholder: "x-xxxx-xxxxx-xx-x" }).el,
        conditionalUpload(store, "student.hasIdCard", "student.idCardFile", {
          label: "บัตรประจำตัวประชาชน",
          yesLabel: HAS_ID_CARD_LABELS.yes,
          noLabel: HAS_ID_CARD_LABELS.no,
          uploadLabel: "สำเนาบัตรประจำตัวประชาชน",
        }),
        uploadField(store, "student.birthCertFile", { label: "สำเนาสูติบัตรนักเรียน", divider: false }).el,
      ],
    }),
    sectionCard({
      no: 3,
      title: "ที่อยู่",
      children: [
        formRow({
          label: "ที่อยู่ตามทะเบียนบ้าน",
          required: true,
          group: true,
          control: addressGroup(store, "student.registeredAddress", { withUpload: true }),
        }).el,
        formRow({
          label: "ที่อยู่ที่สามารถติดต่อได้",
          required: true,
          group: true,
          divider: false,
          control: addressGroup(store, "student.contactAddress", { sameAsSource: "student.registeredAddress" }),
        }).el,
      ],
    }),
    sectionCard({
      no: 4,
      title: "ข้อมูลเพิ่มเติม",
      children: [
        originRow(store, "student", formOptions).el,
        conditionalUpload(store, "student.hasNameChange", "student.nameChangeFile", {
          label: "นักเรียนเคยเปลี่ยนชื่อ – นามสกุลหรือไม่",
          yesLabel: NAME_CHANGE_LABELS.yes,
          noLabel: NAME_CHANGE_LABELS.no,
          uploadLabel: "หลักฐานการเปลี่ยนชื่อ – นามสกุล",
        }),
      ],
    }),
  );
}

/* ---------- S05 ข้อมูลบิดา มารดา และผู้ปกครอง ---------- */

const PERSON_TITLE = { father: "ข้อมูลบิดา", mother: "ข้อมูลมารดา" };
/** ข้อความใต้ช่องที่ไม่บังคับเมื่อบิดา/มารดาเสียชีวิต (Figma 82:10066) */
const OPTIONAL_HELPER = "ไม่จำเป็นต้องกรอก";

/**
 * บิดา / มารดา: เลือก "เสียชีวิต" แล้ว อาชีพ รายได้ และเบอร์โทร แสดง "(ถ้ามี)" และไม่บังคับ
 * ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" แล้วคัดลอกที่อยู่ตามทะเบียนบ้านของนักเรียนมาแบบแก้ไม่ได้
 */
function personSection(store, role, no) {
  const base = `family.${role}`;
  const occupation = textField(store, `${base}.occupation`, { label: "อาชีพ" });
  const income = selectField(store, `${base}.annualIncome`, { label: "รายได้ต่อปี", options: formOptions("annualIncomes") });
  const phone = textField(store, `${base}.phone`, {
    label: "เบอร์โทรศัพท์ที่ติดต่อได้",
    mask: "phone",
    type: "tel",
    placeholder: "0xx-xxx-xxxx",
  });

  let wasDeceased = isDeceased(store.get(`${base}.lifeStatus`));
  store.watch(() => {
    const deceased = isDeceased(store.get(`${base}.lifeStatus`));
    for (const row of [occupation, income, phone]) {
      row.setRequired(deceased ? "optional" : true);
      row.setHelper(deceased ? OPTIONAL_HELPER : undefined);
    }
    // เปลี่ยนเป็น "เสียชีวิต": ช่องที่ไม่บังคับแล้วไม่ต้องค้าง error "กรุณากรอกข้อมูล"
    if (deceased && !wasDeceased) {
      wasDeceased = true;
      store.clearErrors([`${base}.occupation`, `${base}.annualIncome`]);
      if (!store.get(`${base}.phone`)) store.clearErrors(`${base}.phone`);
    }
    wasDeceased = deceased;
  });

  return sectionCard({
    no,
    title: PERSON_TITLE[role],
    children: [
      nameRow(store, `${base}.name`, role).el,
      textField(store, `${base}.idCard`, { label: "เลขประจำตัวประชาชน 13 หลัก", mask: "id13", placeholder: "x-xxxx-xxxxx-xx-x" }).el,
      uploadField(store, `${base}.idCardFile`, { label: "สำเนาบัตรประจำตัวประชาชน" }).el,
      originRow(store, base, formOptions).el,
      withOtherField(store, `${base}.lifeStatus`, `${base}.lifeStatusOther`, {
        type: "radio",
        layout: "row",
        label: "สถานภาพ",
        options: formOptions("lifeStatuses"),
      }).el,
      occupation.el,
      income.el,
      phone.el,
      formRow({
        label: "ที่อยู่ตามทะเบียนบ้าน",
        required: true,
        group: true,
        divider: false,
        control: addressGroup(store, `${base}.address`, {
          withUpload: true,
          sameAsSource: "student.registeredAddress",
          sameAsReadOnly: true,
          sameAsLabel: "ใช้ที่อยู่เดียวกับนักเรียน",
        }),
      }).el,
    ],
  });
}

export function familyStep(store) {
  /** เลือกบิดาหรือมารดาเป็นผู้ปกครอง → เติมชื่อและเบอร์ให้ (แก้ต่อได้) */
  const fillGuardian = (relation) => {
    if (relation !== "father" && relation !== "mother") return;
    const person = store.get(`family.${relation}`);
    store.set("family.guardian.name", { ...person.name }, { validate: false });
    store.set("family.guardian.phone", person.phone, { validate: false });
    store.clearErrors(["family.guardian.name", "family.guardian.phone"]);
  };

  return h(
    "div",
    { class: "step-body" },
    sectionCard({
      no: 1,
      title: "สถานภาพบิดา-มารดา",
      children: selectField(store, "family.parentsStatus", {
        label: "สถานภาพปัจจุบันของบิดา-มารดา",
        options: formOptions("parentsStatuses"),
        divider: false,
      }).el,
    }),
    personSection(store, "father", 2),
    personSection(store, "mother", 3),
    sectionCard({
      no: 4,
      title: "ข้อมูลผู้ปกครอง",
      children: [
        nameRow(store, "family.guardian.name", "guardian").el,
        withOtherField(store, "family.guardian.relation", "family.guardian.relationOther", {
          type: "radio",
          layout: "row",
          label: "เกี่ยวข้องกับนักเรียนในฐานะ",
          options: formOptions("guardianRelations"),
          otherLabel: "อื่น ๆ (โปรดระบุ)",
          onValueChange: fillGuardian,
        }).el,
        textField(store, "family.guardian.phone", {
          label: "เบอร์โทรศัพท์ที่ติดต่อได้",
          mask: "phone",
          type: "tel",
          placeholder: "0xx-xxx-xxxx",
          divider: false,
        }).el,
      ],
    }),
  );
}

/* ---------- S09 ข้อมูลอื่นๆ ---------- */

export function otherStep(store) {
  const { reviewAlert } = content.apply;
  return [
    radioField(store, "other.tuitionReimbursement", { label: "การเบิกค่าเล่าเรียน", options: TUITION_OPTIONS }).el,
    radioField(store, "other.studentType", { label: "ประเภทนักเรียน", options: STUDENT_TYPE_OPTIONS, divider: false }).el,
    h("div", { class: "step-note" }, alert({ type: "warning", title: reviewAlert.title, text: reviewAlert.text })),
  ];
}
