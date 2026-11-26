import { getPreferenceValues, MenuBarExtra, open } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { api } from "./api";

type DeckDue = { id: number; name: string; due_count: number | null };

export default function DueCount() {
  const { data, isLoading } = usePromise(() => api<DeckDue[]>("/api/decks"));
  const due = (data ?? []).filter(d => (d.due_count ?? 0) > 0);
  const total = due.reduce((n, d) => n + (d.due_count ?? 0), 0);
  const { appUrl } = getPreferenceValues<{ appUrl: string }>();
  return (
    <MenuBarExtra isLoading={isLoading} icon="extension-icon.png" title={data ? String(total) : undefined} tooltip="Cards due">
      {due.length === 0 && !isLoading && <MenuBarExtra.Item title="Nothing due 🎉" />}
      {due.map(d => <MenuBarExtra.Item key={d.id} title={`${d.name}: ${d.due_count}`} onAction={() => open(appUrl)} />)}
    </MenuBarExtra>
  );
}
