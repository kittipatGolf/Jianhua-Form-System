import type { Address, ApplicationForm, Person, PersonName } from "@/types/application";

const emptyAddress = (): Address => ({
  houseNo: "",
  moo: "",
  subdistrict: "",
  district: "",
  province: "",
  postcode: "",
});

const emptyName = (): PersonName => ({ prefix: "", prefixOther: "", firstName: "", lastName: "" });

const emptyPerson = (): Person => ({
  name: emptyName(),
  idCard: "",
  idCardFile: null,
  ethnicity: "",
  ethnicityOther: "",
  nationality: "",
  nationalityOther: "",
  religion: "",
  religionOther: "",
  lifeStatus: "",
  lifeStatusOther: "",
  occupation: "",
  annualIncome: "",
  phone: "",
  address: { ...emptyAddress(), houseRegFile: null, sameAs: false },
});

/** ค่าเริ่มต้นของฟอร์มสมัคร (ทุกช่องว่าง) */
export function emptyApplicationForm(): ApplicationForm {
  return {
    general: { gradeLevel: "", grade: "", applicationDate: "" },
    student: {
      photo: null,
      name: emptyName(),
      birthDate: "",
      bloodType: "",
      medicalConditions: "",
      idCard: "",
      hasIdCard: "",
      idCardFile: null,
      birthCertFile: null,
      registeredAddress: { ...emptyAddress(), houseRegFile: null },
      contactAddress: { ...emptyAddress(), sameAs: false },
      ethnicity: "",
      ethnicityOther: "",
      nationality: "",
      nationalityOther: "",
      religion: "",
      religionOther: "",
      hasNameChange: "",
      nameChangeFile: null,
    },
    family: {
      parentsStatus: "",
      father: emptyPerson(),
      mother: emptyPerson(),
      guardian: { name: emptyName(), relation: "", relationOther: "", phone: "" },
    },
    other: { tuitionReimbursement: "", studentType: "" },
  };
}
