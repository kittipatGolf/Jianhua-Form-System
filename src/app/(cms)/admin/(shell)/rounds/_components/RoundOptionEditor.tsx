"use client";

import { useState } from "react";
import type { RoundOption, RoundOptionGroup } from "@/types/round";
import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { errorMessage } from "@/api";
import { Alert, Button, IconButton, Input, Modal } from "@/components/ui";

const text = content.cms.rounds;

export function RoundOptionEditor({ group, items, onSave, onClose }: {
  group: RoundOptionGroup;
  items: RoundOption[];
  onSave: (items: RoundOption[]) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(items);
  const [dragged, setDragged] = useState<string>();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  function move(from: number, to: number) {
    if (from < 0 || from === to || to < 0 || to >= draft.length) return;
    setDraft((list) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  async function save() {
    if (saving) return;
    const clean = draft.map((item) => ({ ...item, label: item.label.trim() }));
    const labels = clean.map(({ label }) => label.toLowerCase());
    if (!labels.length || labels.some((label) => !label) || new Set(labels).size !== labels.length) {
      setError(messages.roundOptionsInvalid);
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      await onSave(clean);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      layout="divided"
      size="lg"
      className="md:max-w-140"
      title={`${text.editOptions} · ${text.optionGroups[group].label}`}
      onClose={() => { if (!saving) onClose(); }}
      hideCloseButton={saving}
      disableBackdropClose={saving}
      footer={
        <>
          <Button variant="secondary" disabled={saving} onClick={onClose}>{text.cancel}</Button>
          <Button loading={saving} onClick={() => void save()}>{text.save}</Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-4">
        {error && <Alert type="error">{error}</Alert>}
        <ul className="flex w-full flex-col gap-2">
          {draft.map((item, i) => (
            <li
              key={item.value}
              className="flex items-center gap-2"
              onDragOver={(event) => { if (dragged) event.preventDefault(); }}
              onDrop={(event) => {
                event.preventDefault();
                move(draft.findIndex((entry) => entry.value === dragged), i);
                setDragged(undefined);
              }}
            >
              <IconButton
                icon="grip"
                label={text.moveOption(i + 1)}
                className="size-5! cursor-grab"
                draggable={!saving}
                disabled={saving}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", item.value);
                  setDragged(item.value);
                }}
                onDragEnd={() => setDragged(undefined)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                  event.preventDefault();
                  move(i, event.key === "ArrowUp" ? i - 1 : i + 1);
                }}
              />
              <Input
                aria-label={text.option(i + 1)}
                value={item.label}
                readOnly={saving}
                onChange={(event) => {
                  const label = event.target.value;
                  setDraft((list) => list.map((entry) => entry.value === item.value ? { ...entry, label } : entry));
                }}
              />
              <IconButton
                icon="trash"
                label={text.removeOption(i + 1)}
                disabled={saving}
                onClick={() => setDraft((list) => list.filter((entry) => entry.value !== item.value))}
              />
            </li>
          ))}
        </ul>
        <Button
          variant="secondary"
          iconLeft="plus"
          disabled={saving}
          onClick={() => {
            const value = crypto.randomUUID?.() ?? `option-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            setDraft((list) => [...list, { value, label: "", ...(group === "documents" ? { tag: "required" as const } : {}) }]);
          }}
        >
          {text.addOption}
        </Button>
      </div>
    </Modal>
  );
}
