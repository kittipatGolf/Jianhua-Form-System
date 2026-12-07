"use client";

import { useId, useState, type FormEvent } from "react";
import { FORM_FIELD_TYPES, type FormDefinition, type FormFieldDefinition, type FormFieldType, type FormRule, type FormStepDefinition } from "@/types/form-editor";
import { messages } from "@/lib/validation/messages";
import { Alert, Button, Input, Modal, Select } from "@/components/ui";
import { Field } from "@/components/form";
import { FIELD_ICONS, editorId, fieldsOf, roundText, text } from "./editor-fields";

const calloutClass = "[--color-info-bg:var(--color-surface-muted)] [--color-info:var(--color-inverse)]";

export function StepDialog({ steps, step, onClose, onSave, onDelete }: {
  steps: FormStepDefinition[];
  step?: FormStepDefinition;
  onClose: () => void;
  onSave: (label: string, after: string) => void;
  onDelete: () => void;
}) {
  const [label, setLabel] = useState(step?.label ?? "");
  const [after, setAfter] = useState(steps.at(-1)?.id ?? "");
  const [invalid, setInvalid] = useState(false);
  const form = useId();
  const core = step?.fields.some((field) => field.core);
  const locked = Boolean(step?.fields.length);
  const index = steps.findIndex((item) => item.id === step?.id);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!label.trim()) {
      setInvalid(true);
      return;
    }
    onSave(label.trim(), after);
  }

  return (
    <Modal
      open
      layout="divided"
      size="lg"
      className="md:max-w-140"
      title={step ? `${text.editStep} · ${text.step(index)}` : text.addStep}
      onClose={onClose}
      footer={
        <>
          {step && <Button variant="link" className="me-auto" disabled={locked} onClick={onDelete}>{text.deleteStep}</Button>}
          <Button variant="secondary" onClick={onClose}>{roundText.cancel}</Button>
          <Button type="submit" form={form}>{step ? roundText.save : text.addStep}</Button>
        </>
      }
    >
      <form id={form} onSubmit={save} noValidate className="flex flex-col gap-4">
        <Field label={text.stepName} required helper={text.stepHint} error={invalid && !label.trim() ? messages.required : undefined}>
          {(props) => <Input {...props} autoFocus value={label} placeholder={text.stepPlaceholder} onChange={(e) => setLabel(e.target.value)} />}
        </Field>
        {!step && (
          <Field label={text.addAfter} required>
            {(props) => <Select {...props} value={after} onChange={setAfter} options={steps.map((item, i) => ({ value: item.id, label: text.step(i, item.label) }))} />}
          </Field>
        )}
        {core && <Alert type="info" className={calloutClass}>{text.stepLocked}</Alert>}
      </form>
    </Modal>
  );
}

export function FieldDialog({ stepLabel, onClose, onSave }: {
  stepLabel: string; onClose: () => void; onSave: (field: FormFieldDefinition) => void;
}) {
  const [type, setType] = useState<FormFieldType>("text");
  const [label, setLabel] = useState("");
  const [invalid, setInvalid] = useState(false);
  const form = useId();
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!label.trim()) {
      setInvalid(true);
      return;
    }
    onSave({ id: editorId(), label: label.trim(), type, helpText: "", required: false, rules: [] });
  }

  return (
    <Modal
      open
      layout="divided"
      size="lg"
      title={`${text.addField} · ${stepLabel}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{roundText.cancel}</Button>
          <Button type="submit" form={form}>{text.addField}</Button>
        </>
      }
    >
      <form id={form} onSubmit={save} noValidate className="flex flex-col gap-5">
        <Field label={text.fieldType} required>
          {({ "aria-labelledby": labelledBy }) => (
            <div aria-labelledby={labelledBy} role="group" className="grid gap-2 sm:grid-cols-3">
              {FORM_FIELD_TYPES.map((choice) => (
                <Button
                  key={choice}
                  variant="ghost"
                  aria-pressed={choice === type}
                  className="justify-start! border border-border px-3! text-label! aria-pressed:border-primary aria-pressed:bg-primary-subtle aria-pressed:text-primary-text"
                  iconLeft={FIELD_ICONS[choice]}
                  onClick={() => setType(choice)}
                >
                  {text.types[choice]}
                </Button>
              ))}
            </div>
          )}
        </Field>
        <Field label={text.fieldLabel} helper={text.fieldHint} required error={invalid && !label.trim() ? messages.required : undefined}>
          {(props) => <Input {...props} value={label} placeholder={text.fieldPlaceholder} onChange={(e) => setLabel(e.target.value)} />}
        </Field>
      </form>
    </Modal>
  );
}

export function RuleDialog({ field, definition, gradeChoices, onClose, onSave }: {
  field: FormFieldDefinition;
  definition: FormDefinition;
  gradeChoices: { value: string; label: string }[];
  onClose: () => void;
  onSave: (rule: FormRule) => void;
}) {
  const fields = fieldsOf(definition).filter((item) => item.id !== field.id && item.type !== "file" && item.type !== "address");
  const [sourceId, setSourceId] = useState(fields.find((item) => item.id === "gradeLevel")?.id ?? fields[0]?.id ?? "");
  const [operator, setOperator] = useState<FormRule["operator"]>("equals");
  const [value, setValue] = useState("");
  const [action, setAction] = useState<FormRule["action"]>("show");
  const [invalid, setInvalid] = useState(false);
  const form = useId();
  const source = fields.find((item) => item.id === sourceId);
  const options = sourceId === "gradeLevel" ? gradeChoices : (source?.options ?? []).map((value) => ({ value, label: value }));
  const operatorText = operator === "equals" ? text.equals : text.notEquals;
  const actionText = action === "show" ? text.show : text.hide;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!source || !value.trim()) {
      setInvalid(true);
      return;
    }
    onSave({ id: editorId(), sourceId, operator, value: value.trim(), action });
  }

  return (
    <Modal
      open
      layout="divided"
      size="lg"
      className="md:max-w-180"
      title={`${text.addRule} · ${field.label}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{roundText.cancel}</Button>
          <Button type="submit" form={form} disabled={!source}>{text.addRule}</Button>
        </>
      }
    >
      <form id={form} onSubmit={save} noValidate className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_2fr]">
          <Field label={text.ruleSource} required>
            {(props) => <Select {...props} value={sourceId} onChange={(next) => { setSourceId(next); setValue(""); }} options={fields.map((item) => ({ value: item.id, label: item.label }))} />}
          </Field>
          <Field label={text.ruleOperator} required>
            {(props) => <Select {...props} value={operator} onChange={(next) => setOperator(next as FormRule["operator"])} options={[
              { value: "equals", label: text.equals }, { value: "not-equals", label: text.notEquals },
            ]} />}
          </Field>
          <Field label={text.ruleValue} required error={invalid && !value.trim() ? messages.required : undefined}>
            {(props) => options.length
              ? <Select {...props} value={value} onChange={setValue} options={options} />
              : <Input {...props} value={value} onChange={(e) => setValue(e.target.value)} />}
          </Field>
        </div>
        <Field label={text.ruleAction} required>
          {(props) => <Select {...props} value={action} onChange={(next) => setAction(next as FormRule["action"])} options={[
            { value: "show", label: text.show }, { value: "hide", label: text.hide },
          ]} />}
        </Field>
        {source && value && (
          <Alert type="info" className={calloutClass}>
            {text.ruleHint(field.label, actionText, source.label, operatorText, options.find((item) => item.value === value)?.label ?? value)}
          </Alert>
        )}
      </form>
    </Modal>
  );
}
