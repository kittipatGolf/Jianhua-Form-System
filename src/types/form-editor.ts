export const FORM_FIELD_TYPES = ["text", "number", "dropdown", "radio", "checkbox", "date", "phone", "file", "address"] as const;
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

export type FormRule = {
  id: string;
  sourceId: string;
  operator: "equals" | "not-equals";
  value: string;
  action: "show" | "hide";
};

export type FormFieldDefinition = {
  id: string;
  type: FormFieldType;
  label: string;
  helpText: string;
  required: boolean;
  /** ช่องของฟอร์มตั้งต้นที่ต้องคงชื่อคีย์ ชนิด และตำแหน่งขั้นไว้ */
  core?: boolean;
  options?: string[];
  rules: FormRule[];
};

export type FormStepDefinition = { id: string; label: string; fields: FormFieldDefinition[] };
export type FormDefinition = { steps: FormStepDefinition[] };
export type FormVersion = { number: number; updatedAt?: string; publishedAt?: string; definition: FormDefinition };
export type RoundForms = { draft?: FormVersion; published: FormVersion[] };
