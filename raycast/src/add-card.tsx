import { Action, ActionPanel, Form, popToRoot, showToast, Toast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { api, Deck } from "./api";

type Values = { deck: string; front: string; back: string; example: string };

export default function AddCard() {
  const { data: decks, isLoading } = usePromise(() => api<Deck[]>("/api/decks"));
  async function submit(v: Values) {
    if (!v.deck || !v.front.trim() || !v.back.trim()) {
      await showToast({ style: Toast.Style.Failure, title: "Deck, front and back are required" });
      return;
    }
    try {
      await api(`/api/decks/${v.deck}/cards`, "POST", { front: v.front.trim(), back: v.back.trim(), example: v.example.trim() });
      await showToast({ style: Toast.Style.Success, title: "Card added" });
      await popToRoot();
    } catch (e) {
      await showToast({ style: Toast.Style.Failure, title: "Add failed", message: String(e) });
    }
  }
  return (
    <Form isLoading={isLoading} actions={<ActionPanel><Action.SubmitForm title="Add Card" onSubmit={submit} /></ActionPanel>}>
      <Form.Dropdown id="deck" title="Deck">
        {(decks ?? []).map(d => <Form.Dropdown.Item key={d.id} value={String(d.id)} title={d.name} />)}
      </Form.Dropdown>
      <Form.TextField id="front" title="Front" />
      <Form.TextArea id="back" title="Back" />
      <Form.TextArea id="example" title="Example" />
    </Form>
  );
}
