"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type DragEvent, type KeyboardEvent } from "react";
import { FORM_FIELD_TYPES, type FormDefinition, type FormFieldDefinition, type FormFieldType, type FormVersion } from "@/types/form-editor";
import { ADMIN_ROUTES, adminRoundHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { createAdminFormVersion, errorMessage, getAdminForm, saveAdminForm } from "@/api";
import { Alert, Badge, Button, Card, ConfirmModal, Icon, IconButton, Input, Modal, Select, Skeleton, Switch, Tabs, useToast } from "@/components/ui";
import { Field } from "@/components/form";
import { CmsPageHeading } from "@/components/layouts";
import { useCms } from "../../../_components/CmsProvider";
import { FieldDialog, RuleDialog, StepDialog } from "./FormEditorDialogs";
import { FIELD_ICONS, editorId, fieldsOf, roundText, supportsOptions, text } from "./editor-fields";

type Data = Awaited<ReturnType<typeof getAdminForm>>;
type Dialog = { kind: "step" | "field"; stepId?: string } | { kind: "rule" | "delete" | "publish" | "preview" };
type Drag = { kind: "step" | "field"; id: string; stepId?: string };
const infoClass = "[--color-info-bg:var(--color-surface-muted)] [--color-info:var(--color-inverse)]";
const clock = new Intl.DateTimeFormat("th-TH", { timeStyle: "short", timeZone: "Asia/Bangkok" });
const typeOptions = FORM_FIELD_TYPES.map((value) => ({ value, label: text.types[value] }));

function reorder<T>(rows: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || to >= rows.length || from === to) return rows;
  const next = [...rows];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
}

export function FormEditorScreen() {
  const { user, year } = useCms();
  const [load, setLoad] = useState<{ year: number; data: Data } | { year: number; error: string }>();
  useEffect(() => {
    if (!user) return;
    let active = true;
    getAdminForm(year).then(
      (data) => { if (active) setLoad({ year, data }); },
      (error: unknown) => { if (active) setLoad({ year, error: errorMessage(error) }); },
    );
    return () => { active = false; };
  }, [user, year]);
  if (load?.year !== year) return <Skeleton type="card" className="h-96" />;
  if ("error" in load) return <Alert type="error">{load.error}</Alert>;
  return <Editor key={year} initial={load.data} />;
}

function Editor({ initial }: { initial: Data }) {
  const router = useRouter();
  const toast = useToast();
  const { refreshRounds } = useCms();
  const { round, forms } = initial;
  const [version, setVersion] = useState<FormVersion>(() => forms.draft ?? forms.published[forms.published.length - 1]);
  const [editing, setEditing] = useState(Boolean(forms.draft));
  const [selectedId, select] = useState<string | undefined>(() => {
    const fields = fieldsOf(version.definition);
    return (fields.find((field) => !field.core) ?? fields.find((field) => field.id === "student.name") ?? fields[0])?.id;
  });
  const [collapsed, setCollapsed] = useState(() => version.definition.steps.slice(2).map((step) => step.id));
  const [dialog, setDialog] = useState<Dialog>();
  const [drag, setDrag] = useState<Drag>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("form");
  const { definition } = version;
  const allFields = fieldsOf(definition);
  const selected = allFields.find((field) => field.id === selectedId);
  const step = definition.steps.find((item) => item.fields.some((field) => field.id === selectedId));
  const dialogStep = definition.steps.find((item) => item.id === (dialog && "stepId" in dialog ? dialog.stepId : undefined));
  const editable = editing && !busy;
  const locked = !editing && round.applicationCount > 0;
  const grades = round.gradeChoices.filter((grade) => round.openGrades.includes(grade.value));
  const stepOptions = definition.steps.map((item, i) => ({ value: item.id, label: text.step(i, item.label) }));

  async function commit(next: FormDefinition) {
    if (!editable) return;
    setError(undefined);
    try {
      setVersion(await saveAdminForm(round.year, version.number, next));
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  function patchField(field: FormFieldDefinition, patch: Partial<FormFieldDefinition>) {
    void commit({ steps: definition.steps.map((item) => ({
      ...item, fields: item.fields.map((value) => value.id === field.id ? { ...value, ...patch } : value),
    })) });
  }

  function moveField(target: string) {
    if (!selected || !step || selected.core || target === step.id) return;
    void commit({ steps: definition.steps.map((item) => ({
      ...item,
      fields: item.id === target ? [...item.fields, selected] : item.fields.filter((value) => value.id !== selected.id),
    })) });
    setCollapsed((ids) => ids.filter((id) => id !== target));
  }

  function move(source: Drag, target: Drag) {
    if (!editable || source.kind !== target.kind || source.id === target.id) return;
    if (source.kind === "step") {
      void commit({ steps: reorder(definition.steps, definition.steps.findIndex((item) => item.id === source.id), definition.steps.findIndex((item) => item.id === target.id)) });
    } else if (source.stepId === target.stepId) {
      void commit({ steps: definition.steps.map((item) => item.id === source.stepId ? {
        ...item, fields: reorder(item.fields, item.fields.findIndex((value) => value.id === source.id), item.fields.findIndex((value) => value.id === target.id)),
      } : item) });
    }
  }

  function dragStart(event: DragEvent, item: Drag) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
    setDrag(item);
  }

  function drop(event: DragEvent, item: Drag) {
    if (!drag) return;
    event.preventDefault();
    event.stopPropagation();
    move(drag, item);
    setDrag(undefined);
  }

  function keyboardMove(event: KeyboardEvent, item: Drag) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const siblings = item.kind === "step" ? definition.steps : definition.steps.find((s) => s.id === item.stepId)?.fields ?? [];
    const index = siblings.findIndex((row) => row.id === item.id);
    const sibling = siblings[index + (event.key === "ArrowUp" ? -1 : 1)];
    if (sibling) move(item, { ...item, id: sibling.id });
  }

  async function publish() {
    if (!editable) return;
    setBusy(true);
    setError(undefined);
    try {
      const published = await saveAdminForm(round.year, version.number, definition, true);
      setVersion(published);
      setEditing(false);
      setDialog(undefined);
      refreshRounds();
      toast.show({ message: text.publishSaved(round.year), type: "success" });
      router.push(ADMIN_ROUTES.rounds);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function newVersion() {
    setBusy(true);
    setError(undefined);
    try {
      setVersion(await createAdminFormVersion(round.year));
      setEditing(true);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const close = () => setDialog(undefined);
  const description = editing
    ? [text.editHint, version.updatedAt && text.autoSaved(clock.format(new Date(version.updatedAt)))].filter(Boolean).join(" · ")
    : text.published(version.number);

  return (
    <>
      <CmsPageHeading
        title={content.cms.yearOption(round.year)}
        description={description}
        actions={
          <>
            <Button className="whitespace-nowrap" variant="secondary" iconLeft="eye" onClick={() => setDialog({ kind: "preview" })}>{roundText.preview}</Button>
            {editing
              ? <Button className="whitespace-nowrap" iconLeft="send" onClick={() => setDialog({ kind: "publish" })}>{text.publish}</Button>
              : <Button className="whitespace-nowrap" iconLeft="plus" loading={busy} onClick={() => void newVersion()}>{text.newVersion}</Button>}
          </>
        }
      />
      <Tabs
        aria-label={roundText.formTab}
        value={tab}
        className="[&>[role=tab]]:text-label"
        items={[
          { value: "general", label: roundText.general },
          { value: "form", label: roundText.formTab, panelId: "form-editor" },
          { value: "conditions", label: roundText.conditions, panelId: "form-editor" },
        ]}
        onChange={(value) => value === "general" ? router.push(adminRoundHref(round.year)) : setTab(value)}
      />
      {error && dialog?.kind !== "publish" && <Alert type="error">{error}</Alert>}
      {locked && <Alert type="warning" title={text.locked}>{text.lockedHint(round.year, round.applicationCount)}</Alert>}
      {tab === "conditions" ? (
        <Card id="form-editor" role="tabpanel" aria-label={roundText.conditions} title={roundText.conditions} bodyClassName="gap-2 p-5">
          {allFields.some((field) => field.rules.length) ? allFields.filter((field) => field.rules.length).map((field) => (
            <Button key={field.id} variant="link" iconLeft="git-branch" className="self-start" onClick={() => { select(field.id); setTab("form"); }}>
              {field.label} · {field.rules.length}
            </Button>
          )) : <p className="text-secondary text-text-muted">{text.noRules}</p>}
        </Card>
      ) : (
        <div id="form-editor" role="tabpanel" aria-label={roundText.formTab} className="grid items-start gap-6 xl:grid-cols-[2fr_3.5fr]">
          <Card
            title={text.structure}
            actions={editable && <Button variant="link" onClick={() => setDialog({ kind: "step" })}>{text.addStep}</Button>}
            bodyClassName="p-4"
          >
            {definition.steps.map((item, i) => {
              const open = !collapsed.includes(item.id);
              const stepDrag: Drag = { kind: "step", id: item.id };
              return (
                <div key={item.id} className="border-b border-border py-1">
                  <div
                    className="flex items-center gap-1"
                    onDragOver={(event) => { if (drag?.kind === "step") event.preventDefault(); }}
                    onDrop={(event) => drop(event, stepDrag)}
                  >
                    {editable && <IconButton icon="grip" className="size-7! cursor-grab" label={text.step(i, item.label)} draggable
                      onDragStart={(e) => dragStart(e, stepDrag)} onDragEnd={() => setDrag(undefined)} onKeyDown={(e) => keyboardMove(e, stepDrag)} />}
                    <Button
                      variant="ghost"
                      iconLeft={open ? "chevron-down" : "chevron-right"}
                      aria-expanded={open}
                      className="min-w-0 flex-1 justify-start! px-1! text-start text-label!"
                      onClick={() => setCollapsed((ids) => open ? [...ids, item.id] : ids.filter((id) => id !== item.id))}
                    >
                      {text.step(i, item.label)}
                    </Button>
                    <span className="shrink-0 text-caption text-text-muted">{text.fields(item.fields.length)}</span>
                    {editable && <IconButton icon="more" className="size-8!" label={`${text.editStep} ${i + 1}`}
                      onClick={() => setDialog({ kind: "step", stepId: item.id })} />}
                  </div>
                  {open && (
                    <div className="flex flex-col gap-2 border-t border-border py-2">
                      {item.fields.map((field) => {
                        const fieldDrag: Drag = { kind: "field", id: field.id, stepId: item.id };
                        return (
                          <div
                            key={field.id}
                            className={`flex items-center gap-1 border rounded-input ${selectedId === field.id && tab === "form" ? "border-primary bg-primary-subtle" : "border-border"}`}
                            onDragOver={(event) => { if (drag?.kind === "field" && drag.stepId === item.id) event.preventDefault(); }}
                            onDrop={(event) => drop(event, fieldDrag)}
                          >
                            {editable && <IconButton icon="grip" className="size-7! cursor-grab" label={`จัดลำดับ ${field.label}`} draggable
                              onDragStart={(e) => dragStart(e, fieldDrag)} onDragEnd={() => setDrag(undefined)} onKeyDown={(e) => keyboardMove(e, fieldDrag)} />}
                            <Button
                              variant="ghost"
                              className="min-w-0 flex-1 justify-start! px-1! py-2 text-start"
                              aria-pressed={selectedId === field.id}
                              iconLeft={FIELD_ICONS[field.type]}
                              onClick={() => select(field.id)}
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block break-words text-label">{field.label || text.fieldLabel}</span>
                                <span className="block text-caption text-text-muted">{text.types[field.type]}</span>
                              </span>
                              {field.required && <Badge size="sm" tone="danger" dot={false}>บังคับ</Badge>}
                              {field.core && <Icon name="lock" size="sm" aria-label={text.core} />}
                              {field.rules.length > 0 && <Icon name="git-branch" size="sm" />}
                            </Button>
                          </div>
                        );
                      })}
                      {editable && <Button variant="link" iconLeft="plus" className="border border-dashed border-border-field text-label!"
                        onClick={() => setDialog({ kind: "field", stepId: item.id })}>{text.addField}</Button>}
                    </div>
                  )}
                </div>
              );
            })}
            <p className="flex items-center gap-2 pt-3 text-caption text-text-muted"><Icon name="lock" size="sm" />{text.lockedFlow}</p>
          </Card>

          {selected ? (
            <Card
              title={`${text.settings} · ${selected.label || text.fieldLabel}`}
              actions={
                <Button variant="link" iconLeft="trash" disabled={!editable || selected.core}
                  onClick={() => setDialog({ kind: "delete" })}>{text.deleteField}</Button>
              }
              bodyClassName="gap-4 p-5"
            >
              {selected.core && <Alert type="info" className={infoClass}>{text.coreHint}</Alert>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={text.fieldType} required>
                  {(props) => <Select {...props} value={selected.type} options={typeOptions} disabled={!editable || selected.core}
                    onChange={(value) => patchField(selected, { type: value as FormFieldType })} />}
                </Field>
                <Field label={text.fieldStep} required>
                  {(props) => <Select {...props} value={step?.id ?? ""} options={stepOptions} disabled={!editable || selected.core} onChange={moveField} />}
                </Field>
              </div>
              <Field label={text.fieldLabel} required helper={text.fieldHint} className="max-w-none!">
                {(props) => <Input {...props} value={selected.label} readOnly={!editable}
                  onChange={(event) => patchField(selected, { label: event.target.value })} />}
              </Field>
              <Field label={text.helpText} required="optional" helper={text.helpHint} className="max-w-none!">
                {(props) => <Input {...props} value={selected.helpText} readOnly={!editable}
                  onChange={(event) => patchField(selected, { helpText: event.target.value })} />}
              </Field>
              {!selected.core && supportsOptions(selected.type) && (
                <Field label={text.options} className="max-w-none!">
                  {(props) => <Input {...props} key={selected.id} defaultValue={selected.options?.join(", ")} readOnly={!editable}
                    onBlur={(event) => {
                      if (editable) patchField(selected, { options: [...new Set(event.target.value.split(",").map((value) => value.trim()).filter(Boolean))] });
                    }} />}
                </Field>
              )}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-label">{text.required}</p>
                  <p id="form-required-hint" className="text-caption text-text-muted">{text.requiredHint}</p>
                </div>
                <Switch aria-label={text.required} aria-describedby="form-required-hint" checked={selected.required}
                  disabled={!editable || selected.core} onChange={(required) => patchField(selected, { required })} />
              </div>
              <div className="flex flex-col items-start gap-2 border-t border-border pt-4">
                <h3 className="text-label">{text.rules}</h3>
                {!selected.rules.length && <p className="text-secondary text-text-muted">{text.noRules}</p>}
                {selected.rules.map((rule) => (
                  <div key={rule.id} className="flex w-full items-center justify-between gap-3">
                    <p className="min-w-0 text-secondary">
                      {text.ruleHint(selected.label, rule.action === "show" ? text.show : text.hide,
                        allFields.find((field) => field.id === rule.sourceId)?.label ?? rule.sourceId,
                        rule.operator === "equals" ? text.equals : text.notEquals,
                        grades.find((grade) => grade.value === rule.value)?.label ?? rule.value)}
                    </p>
                    {editable && !selected.core && <IconButton icon="trash" label="ลบเงื่อนไข"
                      onClick={() => patchField(selected, { rules: selected.rules.filter((item) => item.id !== rule.id) })} />}
                  </div>
                ))}
                {editable && !selected.core && <Button variant="secondary" iconLeft="git-branch" onClick={() => setDialog({ kind: "rule" })}>{text.addRule}</Button>}
              </div>
              {!selected.core && <Alert type="info" className={infoClass}>{text.exportHint}</Alert>}
            </Card>
          ) : <Card title={text.settings} bodyClassName="p-5"><p className="text-secondary text-text-muted">{text.pickField}</p></Card>}
        </div>
      )}

      {dialog?.kind === "step" && (
        <StepDialog steps={definition.steps} step={dialogStep} onClose={close}
          onSave={(label, after) => {
            if (dialogStep) {
              void commit({ steps: definition.steps.map((item) => item.id === dialogStep.id ? { ...item, label } : item) });
            } else {
              const next = [...definition.steps];
              next.splice(next.findIndex((item) => item.id === after) + 1, 0, { id: editorId(), label, fields: [] });
              void commit({ steps: next });
            }
            close();
          }}
          onDelete={() => {
            if (dialogStep?.fields.length === 0) void commit({ steps: definition.steps.filter((item) => item.id !== dialogStep.id) });
            close();
          }}
        />
      )}
      {dialog?.kind === "field" && dialogStep && (
        <FieldDialog stepLabel={text.step(definition.steps.indexOf(dialogStep), dialogStep.label)} onClose={close}
          onSave={(field) => {
            void commit({ steps: definition.steps.map((item) => item.id === dialogStep.id ? { ...item, fields: [...item.fields, field] } : item) });
            select(field.id);
            close();
          }}
        />
      )}
      {dialog?.kind === "rule" && selected && (
        <RuleDialog field={selected} definition={definition} gradeChoices={grades} onClose={close}
          onSave={(rule) => { patchField(selected, { rules: [...selected.rules, rule] }); close(); }} />
      )}
      {dialog?.kind === "delete" && selected && !selected.core && (
        <ConfirmModal open variant="danger" title={`${text.deleteField} “${selected.label}”`} description={text.deleteDescription}
          confirmLabel={text.deleteField} onCancel={close} onConfirm={() => {
            void commit({ steps: definition.steps.map((item) => ({
              ...item,
              fields: item.fields.filter((field) => field.id !== selected.id).map((field) => ({
                ...field, rules: field.rules.filter((rule) => rule.sourceId !== selected.id),
              })),
            })) });
            select(undefined);
            close();
          }} />
      )}
      {dialog?.kind === "publish" && (
        <ConfirmModal open title={text.publishTitle(round.year)}
          description={<>{text.publishDescription}{error && <span role="alert" className="mt-2 block text-danger">{error}</span>}</>}
          confirmLabel={text.publishConfirm} cancelLabel={text.publishBack} loading={busy}
          onCancel={() => { close(); setError(undefined); }} onConfirm={() => void publish()} />
      )}
      {dialog?.kind === "preview" && (
        <Modal open layout="divided" size="lg" title={`${roundText.preview} · ${content.cms.yearOption(round.year)}`} onClose={close}
          footer={<Button variant="secondary" onClick={close}>{roundText.close}</Button>}>
          <p className="mb-4 text-secondary text-text-muted">{text.previewHint}</p>
          <div className="flex flex-col gap-4">
            {definition.steps.map((item, i) => (
              <Card key={item.id} title={text.step(i, item.label)} bodyClassName="gap-3 p-4">
                {item.fields.map((field) => (
                  <Field key={field.id} label={field.label || text.fieldLabel} helper={field.helpText || undefined} required={field.required}>
                    {(props) => supportsOptions(field.type)
                      ? <Select {...props} options={(field.id === "gradeLevel" ? grades : (field.options ?? []).map((value) => ({ value, label: value })))} />
                      : <Input {...props} type={field.type === "number" || field.type === "date" ? field.type : field.type === "phone" ? "tel" : "text"} />}
                  </Field>
                ))}
              </Card>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
