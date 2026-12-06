import type { Address, ApplicationForm, Person } from "@/types/application";

const emptyAddress = (): Address => ({
  houseNo: "",
  moo: "",
  subdistrict: "",
  district: "",
  province: "",
  postcode: "",
});

const emptyPerson = (): Person => ({
  name: { prefix: "", prefixOther: "", firstName: "", lastName: "" },
  idCard: "",
  nationality: "",
  nationalityOther: "",
  religion: "",
  religionOther: "",
  occupation: "",
  workplace: "",
  annualIncome: "",
  phone: "",
});

/** ค่าเริ่มต้นของฟอร์มสมัคร (ทุกช่องว่าง) */
export function emptyApplicationForm(): ApplicationForm {
  return {
    general: { gradeLevel: "", grade: "", applicationDate: "" },
    student: {
      name: { prefix: "", prefixOther: "", firstName: "", lastName: "" },
      idCard: "",
      birthDate: "",
      bloodType: "",
      ethnicity: "",
      ethnicityOther: "",
      nationality: "",
      nationalityOther: "",
      religion: "",
      religionOther: "",
      photo: null,
      registeredAddress: { ...emptyAddress(), houseRegFile: null },
      contactAddress: { ...emptyAddress(), sameAs: false },
    },
    family: {
      father: emptyPerson(),
      mother: emptyPerson(),
      parentsStatus: "",
      parentsStatusOther: "",
      guardian: { type: "father" },
    },
    other: { tuitionReimbursement: "", studentType: "" },
  };
}
