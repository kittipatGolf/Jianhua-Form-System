import type { FormDefinition, FormFieldDefinition, FormFieldType } from "@/types/form-editor";

function field(id: string, label: string, type: FormFieldType, required = true, options?: string[]): FormFieldDefinition {
  return { id, label, type, required, core: true, helpText: "", options, rules: [] };
}

const yesNo = ["มี", "ไม่มี"];
const parentFields = (parent: "father" | "mother", title: string) => [
  field(`${parent}.name`, `ชื่อ–นามสกุล${title}`, "text"),
  field(`${parent}.idCard`, `เลขประจำตัวประชาชน${title}`, "number"),
  field(`${parent}.idCardFile`, `สำเนาบัตรประจำตัวประชาชน${title}`, "file"),
  field(`${parent}.lifeStatus`, `สถานภาพ${title}`, "radio", true, ["มีชีวิตอยู่", "เสียชีวิต", "อื่นๆ"]),
  field(`${parent}.occupation`, `อาชีพ${title}`, "text"),
  field(`${parent}.annualIncome`, `รายได้ต่อปี${title}`, "dropdown"),
  field(`${parent}.phone`, `เบอร์โทรศัพท์${title}`, "phone"),
  field(`${parent}.ethnicity`, `เชื้อชาติ${title}`, "dropdown"),
  field(`${parent}.nationality`, `สัญชาติ${title}`, "dropdown"),
  field(`${parent}.religion`, `ศาสนา${title}`, "dropdown"),
  field(`${parent}.address`, `ที่อยู่ตามทะเบียนบ้าน${title}`, "address"),
];

/** โครงตั้งต้นจากขั้นสมัครเดิมของหน้าเว็บ ใช้รหัสช่องคงที่สำหรับการอ้างอิงเวอร์ชัน */
export function baseAdmissionForm(): FormDefinition {
  return {
    steps: [
      { id: "general", label: "ข้อมูลทั่วไป", fields: [
        { ...field("applicationDate", "วันที่สมัคร", "date", false), helpText: "ระบบใส่ให้" },
        field("gradeLevel", "ระดับชั้นที่สมัคร", "dropdown"),
      ] },
      { id: "student", label: "ข้อมูลนักเรียน", fields: [
        field("student.name", "ชื่อ–นามสกุล", "text"),
        field("student.idCard", "เลขประจำตัวประชาชน", "number"),
        field("student.birthDate", "วันเกิด", "date"),
        field("student.medicalConditions", "โรคประจำตัว", "text", false),
        field("student.hasIdCard", "มีบัตรประชาชนแล้วหรือไม่", "radio", true, yesNo),
        field("student.photo", "รูปชุดนักเรียน 1 นิ้ว", "file"),
        field("student.bloodType", "กลุ่มเลือด", "dropdown"),
        field("student.idCardFile", "สำเนาบัตรประจำตัวประชาชน", "file", false),
        field("student.birthCertFile", "สำเนาสูติบัตรนักเรียน", "file"),
        field("student.registeredAddress", "ที่อยู่ตามทะเบียนบ้าน", "address"),
        field("student.contactAddress", "ที่อยู่ที่สามารถติดต่อได้", "address"),
        field("student.ethnicity", "เชื้อชาติ", "dropdown"),
        field("student.nationality", "สัญชาติ", "dropdown"),
        field("student.religion", "ศาสนา", "dropdown"),
        field("student.hasNameChange", "เคยเปลี่ยนชื่อ–นามสกุลหรือไม่", "radio", true, ["เคย", "ไม่เคย"]),
        field("student.nameChangeFile", "หลักฐานการเปลี่ยนชื่อ–นามสกุล", "file", false),
      ] },
      { id: "family", label: "ข้อมูลบิดา มารดา และผู้ปกครอง", fields: [
        field("parentsStatus", "สถานภาพปัจจุบันของบิดา–มารดา", "dropdown"),
        ...parentFields("father", "บิดา"),
        ...parentFields("mother", "มารดา"),
        field("guardian.name", "ชื่อ–นามสกุลผู้ปกครอง", "text"),
        field("guardian.relation", "เกี่ยวข้องกับนักเรียนในฐานะ", "radio", true, ["บิดา", "มารดา", "อื่นๆ"]),
        field("guardian.phone", "เบอร์โทรศัพท์ผู้ปกครอง", "phone"),
      ] },
      { id: "other", label: "ข้อมูลอื่นๆ", fields: [
        field("tuitionReimbursement", "การเบิกค่าเล่าเรียน", "radio", true, ["เบิกได้", "เบิกไม่ได้"]),
        field("studentType", "ประเภทนักเรียน", "radio", true, ["ไป–กลับ", "ประจำ"]),
      ] },
    ],
  };
}
