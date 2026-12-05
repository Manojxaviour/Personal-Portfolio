import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";
import { SETTINGS_GROUPS } from "@/lib/resources";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/forms";
import { saveSettings } from "../actions";

export default async function SettingsPage() {
  if (!(await getAdmin())) notFound();
  const values = await getSettings();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Site settings" description="Text, photo and links used across the whole site." />
      <SettingsForm action={saveSettings} groups={SETTINGS_GROUPS} values={values} />
    </div>
  );
}
