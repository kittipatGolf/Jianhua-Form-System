import type { Metadata } from "next";
import { Suspense } from "react";
import { content } from "@/lib/content";
import { Skeleton } from "@/components/ui";
import { FormEditorScreen } from "../../../form/_components/FormEditorScreen";

export const metadata: Metadata = { title: content.cms.pages.form.title };

export default function RoundFormPage() {
  return <Suspense fallback={<Skeleton type="card" className="h-96" />}><FormEditorScreen /></Suspense>;
}
