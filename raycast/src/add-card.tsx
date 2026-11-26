import { Action, ActionPanel, Form, getSelectedText, LocalStorage, popToRoot, showToast, Toast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { api, Deck } from "./api";

type Values = { deck: string; type: string; front: string; back: string; example: string };
const TYPES = ["vocab", "collocation", "phrasal", "idiom", "sentence"];

export default function AddCard() {
  // Load decks, last-used deck/type and the current selection together; the form renders once they're in,
  // because Form defaultValue only applies on mount.
  const { data, isLoading } = usePromise(async () => {
    const [decks, lastDeck, lastType, selected] = await Promise.all([
      api<Deck[]>("/api/decks"),
      LocalStorage.getItem<string>("lastDeck"),
      LocalStorage.getItem<string>("lastType"),
      getSelectedText().catch(() => ""), // nothing selected / no permission → empty
    ]);
    return { decks, lastDeck, lastType, selected: selected.trim() };
  });

  async function submit(v: Values) {
    if (!v.deck || !v.front.trim() || !v.back.trim()) {
      await showToast({ style: Toast.Style.Failure, title: "Deck, front and back are required" });
      return;
    }
    try {
      await api(`/api/decks/${v.deck}/cards`, "POST", { front: v.front.trim(), back: v.back.trim(), example: v.example.trim(), type: v.type });
      await Promise.all([LocalStorage.setItem("lastDeck", v.deck), LocalStorage.setItem("lastType", v.type)]);
      await showToast({ style: Toast.Style.Success, title: "Card added" });
      await popToRoot();
    } catch (e) {
      await showToast({ style: Toast.Style.Failure, title: "Add failed", message: String(e) });
    }
  }

  return (
    <Form isLoading={isLoading} actions={<ActionPanel><Action.SubmitForm title="Add Card" onSubmit={submit} /></ActionPanel>}>
      {data && (
        <>
          <Form.Dropdown id="deck" title="Deck" defaultValue={data.decks.some(d => String(d.id) === data.lastDeck) ? data.lastDeck : undefined}>
            {data.decks.map(d => <Form.Dropdown.Item key={d.id} value={String(d.id)} title={d.name} />)}
          </Form.Dropdown>
          <Form.Dropdown id="type" title="Type" defaultValue={TYPES.includes(data.lastType ?? "") ? data.lastType : "vocab"}>
            {TYPES.map(t => <Form.Dropdown.Item key={t} value={t} title={t} />)}
          </Form.Dropdown>
          <Form.TextField id="front" title="Front" defaultValue={data.selected} />
          <Form.TextArea id="back" title="Back" />
          <Form.TextArea id="example" title="Example" />
        </>
      )}
    </Form>
  );
}
