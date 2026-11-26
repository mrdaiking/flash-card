import { Action, ActionPanel, Detail, List, showToast, Toast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useState } from "react";
import { api, Card } from "./api";

const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "[image]");

export default function SearchCards() {
  const [q, setQ] = useState("");
  const { data, isLoading } = usePromise(
    async (query: string) => (query.trim() ? api<Card[]>(`/api/cards/search?q=${encodeURIComponent(query.trim())}&limit=30`) : []),
    [q],
    { onError: async e => {
        await showToast({ style: Toast.Style.Failure, title: "Search failed", message: e.message });
      },
    },
  );
  return (
    <List isLoading={isLoading} onSearchTextChange={setQ} throttle searchBarPlaceholder="Search cards…">
      {(data ?? []).map(c => (
        <List.Item
          key={c.id}
          title={plain(c.front).split("\n")[0]}
          subtitle={plain(c.back).split("\n")[0]}
          accessories={[{ tag: c.deck_name }]}
          actions={
            <ActionPanel>
              <Action.Push title="Show Card" target={<CardDetail c={c} />} />
              <Action.CopyToClipboard title="Copy Back" content={plain(c.back)} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

function CardDetail({ c }: { c: Card }) {
  return <Detail markdown={`# ${plain(c.front)}\n\n${plain(c.back)}${c.example ? `\n\n---\n${plain(c.example)}` : ""}`} />;
}
