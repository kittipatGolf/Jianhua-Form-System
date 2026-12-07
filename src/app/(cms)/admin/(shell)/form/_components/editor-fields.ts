import type { FormDefinition, FormFieldType } from "@/types/form-editor";
import { content } from "@/lib/content";
import type { IconName } from "@/components/ui";

export const text = content.cms.formEditor;
export const roundText = content.cms.rounds;
export const FIELD_ICONS: Record<FormFieldType, IconName> = {
  text: "type", number: "hash", dropdown: "list", radio: "circle-dot", checkbox: "square-check",
  date: "calendar", phone: "phone", file: "upload", address: "map-pin",
};
export const supportsOptions = (type: FormFieldType) => type === "dropdown" || type === "radio" || type === "checkbox";
export const fieldsOf = (definition: FormDefinition) => definition.steps.flatMap((step) => step.fields);
export const editorId = () => crypto.randomUUID?.() ?? `field-${Date.now()}-${Math.random().toString(36).slice(2)}`;
