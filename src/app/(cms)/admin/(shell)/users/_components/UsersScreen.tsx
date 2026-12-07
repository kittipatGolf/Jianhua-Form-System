"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { z } from "zod";
import type { AdminInvitation } from "@/types/admin";
import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { errorMessage, listAdminInvitations, saveAdminInvitation } from "@/api";
import { Alert, Badge, Button, Card, DataTable, DetailList, DetailRow, IconButton, Input, Modal, RadioGroup, Switch, useToast, type DataTableColumn } from "@/components/ui";
import { Field } from "@/components/form";
import { CmsPageHeading } from "@/components/layouts";
import { useCms } from "../../../_components/CmsProvider";

const { users: text, pages, rounds } = content.cms;
type Row = AdminInvitation & { active: boolean };
const columns: DataTableColumn<Row>[] = [
  { key: "name", header: text.name, variant: "strong", render: (row) => row.name },
  { key: "email", header: text.email, render: (row) => row.email },
  { key: "role", header: text.role, render: (row) => row.role === "admin" ? text.admin : text.staff },
  { key: "status", header: text.status, render: (row) => <Badge tone={row.active ? "success" : "muted"}>{row.active ? text.active : text.pending}</Badge> },
  { key: "lastSeen", header: text.lastSeen, render: () => "—" },
];

export function UsersScreen() {
  const { user } = useCms();
  const toast = useToast();
  const [items, setItems] = useState<AdminInvitation[]>();
  const [error, setError] = useState<string>();
  const [selected, select] = useState<AdminInvitation | "new">();

  useEffect(() => {
    if (!user) return;
    let active = true;
    listAdminInvitations(user).then(
      (next) => { if (active) setItems(next); },
      (err: unknown) => { if (active) setError(errorMessage(err)); },
    );
    return () => { active = false; };
  }, [user]);

  const rows: Row[] = user && items ? [
    { ...user, active: true },
    ...items.map((item) => ({ ...item, active: false })),
  ] : [];

  return (
    <>
      <CmsPageHeading title={pages.users.title} description={text.total(rows.length, rows.filter((row) => row.active).length)}
        actions={<Button iconLeft="plus" disabled={!items} onClick={() => select("new")}>{text.add}</Button>} />
      {error && <Alert type="error">{error}</Alert>}
      <Card>
        <DataTable
          rows={rows}
          rowKey={(row) => row.id}
          loading={!items && !error}
          className="[&_tbody_td:last-child]:py-0"
          columns={[
            ...columns,
            {
              key: "actions", srHeader: rounds.edit, align: "end", render: (row) => (
                <div className="flex items-center justify-end gap-2">
                  <IconButton icon="pen" label={`${rounds.edit} ${row.name}`} disabled={row.active} onClick={() => select(row)} />
                  <Switch checked={row.active} disabled aria-label={`${text.status} ${row.name}`} />
                </div>
              ),
            },
          ]}
        />
      </Card>
      <Card title={text.permissions}>
        <DetailList>
          <DetailRow label={text.admin} value={text.adminHint} />
          <DetailRow label={text.staff} value={text.staffHint} />
        </DetailList>
      </Card>
      {selected && user && (
        <InvitationDialog
          initial={selected === "new" ? undefined : selected}
          onClose={() => select(undefined)}
          onSave={async (data, id) => {
            const next = await saveAdminInvitation(user, data, id);
            setItems((current) => id ? current?.map((item) => item.id === id ? next : item) : [...(current ?? []), next]);
            select(undefined);
            toast.show({ type: "success", message: text.localSaved });
          }}
        />
      )}
    </>
  );
}

function InvitationDialog({ initial, onClose, onSave }: {
  initial?: AdminInvitation;
  onClose: () => void;
  onSave: (data: Omit<AdminInvitation, "id">, id?: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [role, setRole] = useState<AdminInvitation["role"]>(initial?.role ?? "staff");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const form = useId();
  const emailValid = z.email().safeParse(email.trim()).success;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setSubmitted(true);
    if (!emailValid || !name.trim()) return;
    setPending(true);
    setError(undefined);
    try {
      await onSave({ name, email, role }, initial?.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal open layout="divided" size="lg" className="md:max-w-140" title={initial ? "แก้ไขผู้ใช้" : text.add}
      onClose={() => { if (!pending) onClose(); }} disableBackdropClose={pending}
      footer={
        <>
          <Button variant="secondary" disabled={pending} onClick={onClose}>{rounds.cancel}</Button>
          <Button type="submit" form={form} loading={pending}>{initial ? rounds.save : text.add}</Button>
        </>
      }>
      <form id={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
        {error && <Alert type="error">{error}</Alert>}
        <Field label={text.name} required error={submitted && !name.trim() ? messages.required : undefined}>
          {(props) => <Input {...props} value={name} placeholder="เช่น สมใจ ใจดี" onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label={text.email} required helper={text.localInviteHint} error={submitted && !emailValid ? messages.email : undefined}>
          {(props) => <Input {...props} type="email" value={email} placeholder="เช่น name@example.com" onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label={text.role} required>
          {(props) => <RadioGroup {...props} name="invitation-role" variant="boxed" value={role}
            onChange={(value) => setRole(value as AdminInvitation["role"])}
            options={[
              { value: "admin", label: text.admin },
              { value: "staff", label: text.staff },
            ]} />}
        </Field>
      </form>
    </Modal>
  );
}
