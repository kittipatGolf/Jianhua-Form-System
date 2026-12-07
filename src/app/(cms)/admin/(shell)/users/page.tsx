import type { Metadata } from "next";
import { content } from "@/lib/content";
import { UsersScreen } from "./_components/UsersScreen";

const page = content.cms.pages.users;

export const metadata: Metadata = { title: page.title };

export default function AdminUsersPage() {
  return <UsersScreen />;
}
