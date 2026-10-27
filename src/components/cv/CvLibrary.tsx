import { useState } from "react";
import { Copy, FilePlus, FileText, Pencil, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type CvFile = { id: string; name: string; updated_at: string };

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  files: CvFile[];
  currentId: string | null;
  onOpen: (id: string) => void;
  onNew: () => void;
  onDuplicate: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
};

export function CvLibrary(p: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  return (
    <Sheet open={p.open} onOpenChange={p.onOpenChange}>
      <SheetContent side="left" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>My CVs</SheetTitle>
          <SheetDescription>Switch between, duplicate or start a new CV.</SheetDescription>
        </SheetHeader>
        <Button onClick={p.onNew} className="mt-4 w-full">
          <FilePlus className="mr-1.5 h-4 w-4" /> New CV from scratch
        </Button>
        <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
          {p.files.map((f) => {
            const active = f.id === p.currentId;
            return (
              <li
                key={f.id}
                className={`rounded-md border p-3 ${active ? "border-primary bg-accent/40" : "border-border"}`}
              >
                {editing === f.id ? (
                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      p.onRename(f.id, draft.trim() || "Untitled CV");
                      setEditing(null);
                    }}
                  >
                    <Input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
                    <Button size="icon" type="submit" aria-label="Save name">
                      <Check className="h-4 w-4" />
                    </Button>
                  </form>
                ) : (
                  <button
                    className="flex w-full items-start gap-2 text-left"
                    onClick={() => p.onOpen(f.id)}
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{f.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {active ? "Open · " : ""}Edited {new Date(f.updated_at).toLocaleString()}
                      </span>
                    </span>
                  </button>
                )}
                <div className="mt-2 flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditing(f.id);
                      setDraft(f.name);
                    }}
                  >
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Rename
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => p.onDuplicate(f.id)}>
                    <Copy className="mr-1 h-3.5 w-3.5" /> Duplicate
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={p.files.length <= 1}
                    onClick={() => {
                      if (confirm(`Delete "${f.name}"?`)) p.onDelete(f.id);
                    }}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
