"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { AdminRoundRow } from "@/types/round";
import { adminRoundHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDateShort } from "@/lib/date-th";
import { createAdminRound, errorMessage, listAdminRounds } from "@/api";
import { Alert, Button, Card, DataTable, EmptyState, IconButton, StatusBadge, type DataTableColumn } from "@/components/ui";
import { CmsPageHeading } from "@/components/layouts";
import { useCms } from "../../../_components/CmsProvider";

const { pages, rounds: text } = content.cms;
const badgeClass = "gap-1.5! py-0.75! pe-2.5!";
const columns: DataTableColumn<AdminRoundRow>[] = [
  { key: "year", header: text.year, width: "w-45", variant: "strong", render: (round) => round.year },
  {
    key: "window", header: text.window,
    render: (round) => (
      <span className="whitespace-nowrap">
        {formatThaiDateShort(round.openDate)} – {formatThaiDateShort(round.closeDate)}
      </span>
    ),
  },
  { key: "applications", header: text.applications, width: "w-30", render: (round) => round.applicationCount },
  {
    key: "form", header: text.form, width: "w-55",
    render: (round) => <StatusBadge className={badgeClass} status={round.formState === "form-draft" ? "round-draft" : round.formState} />,
  },
  {
    key: "status", header: text.status, width: "w-42.5",
    render: (round) => <StatusBadge className={badgeClass} status={round.state} />,
  },
  {
    key: "view", srHeader: pages.rounds.title, width: "w-30", align: "end",
    render: (round) => <IconButton icon="eye" href={adminRoundHref(round.year)} label={text.view(round.year)} />,
  },
];

export function RoundListScreen() {
  const router = useRouter();
  const { user, refreshRounds } = useCms();
  const [state, setState] = useState<{ rows: AdminRoundRow[] } | { error: string }>();
  const [creating, setCreating] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const [createError, setCreateError] = useState<string>();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listAdminRounds().then(
      (rows) => !cancelled && setState({ rows }),
      (error: unknown) => !cancelled && setState({ error: errorMessage(error) }),
    );
    return () => { cancelled = true; };
  }, [user]);

  async function create() {
    if (!state || !("rows" in state) || creating || navigating) return;
    setCreateError(undefined);
    setCreating(true);
    try {
      const year = await createAdminRound();
      refreshRounds();
      startNavigation(() => router.push(adminRoundHref(year)));
    } catch (error) {
      setCreateError(errorMessage(error));
    } finally {
      setCreating(false);
    }
  }

  const rows = state && "rows" in state ? state.rows : undefined;
  const error = state && "error" in state ? state.error : createError;

  return (
    <>
      <CmsPageHeading
        title={pages.rounds.title}
        description={text.description}
        actions={
          <Button iconLeft="plus" loading={creating || navigating} disabled={!rows} onClick={() => void create()}>
            {text.create}
          </Button>
        }
      />
      <Alert type="info" className="[--color-info-bg:var(--color-surface-muted)] [--color-info:var(--color-inverse)]">
        {text.copyHint}
      </Alert>
      {error && <Alert type="error">{error}</Alert>}
      <Card>
        <DataTable
          className="[&_tbody_td:last-child]:py-0"
          caption={pages.rounds.title}
          columns={columns}
          rowKey={(row) => String(row.year)}
          rows={rows ?? []}
          loading={!state}
          loadingRows={3}
          empty={rows ? <EmptyState title={text.empty} /> : undefined}
        />
      </Card>
    </>
  );
}
