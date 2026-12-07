import type { Metadata } from "next";
import { content } from "@/lib/content";
import { FormEditorScreen } from "./_components/FormEditorScreen";

const page = content.cms.pages.form;

export const metadata: Metadata = { title: page.title };

export default function AdminFormPage() {
  return <FormEditorScreen />;
}
