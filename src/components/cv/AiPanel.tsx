import * as React from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { aiEditCv, aiImportCv } from "@/lib/ai-cv.functions";
import { sanitizeCv, type CvData } from "@/lib/cv-data";

type Props = { cv: CvData; onChange: (next: CvData) => void };

const EXAMPLES = [
  "Make it look more editorial: serif headings, warmer paper, tighter spacing",
  "Switch to a navy and light grey palette, square photo",
  "Rewrite every bullet to be outcome-first and under 15 words",
];

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.onload = () => resolve(String(reader.result ?? ""));
    if (file.type.startsWith("text/") || /\.(txt|md|json)$/i.test(file.name)) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  });
}

export function AiPanel({ cv, onChange }: Props) {
  const [prompt, setPrompt] = React.useState("");
  const [busy, setBusy] = React.useState<"edit" | "import" | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const runEdit = useServerFn(aiEditCv);
  const runImport = useServerFn(aiImportCv);

  const apply = (raw: unknown, fallback: CvData, clearPhoto = false) => {
    const next = sanitizeCv(raw, fallback);
    if (clearPhoto) {
      next.photoUrl = "";
      if (next.theme) next.theme.photoSize = 0;
    }
    onChange(next);
  };


  const submitPrompt = async () => {
    const text = prompt.trim();
    if (text.length < 3) {
      toast.error("Describe the change you want first.");
      return;
    }
    setBusy("edit");
    try {
      const res = await runEdit({ data: { prompt: text, cv } });
      apply(JSON.parse((res as { cv: string }).cv), cv);
      setPrompt("");
      toast.success("CV updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The AI edit failed");
    } finally {
      setBusy(null);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("That file is larger than 15 MB.");
      return;
    }
    setBusy("import");
    try {
      const dataUrl = await readFile(file);
      const res = await runImport({
        data: { filename: file.name, mimeType: file.type || "text/plain", dataUrl },
      });
      apply(JSON.parse((res as { cv: string }).cv), cv, true);
      toast.success("CV imported — review and refine it below");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not read that CV");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-foreground">
        <Sparkles className="h-3.5 w-3.5" /> AI editor
      </h2>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Describe a design or content change and confirm — the AI rewrites the CV
        for you.
      </p>

      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder="e.g. make the layout more minimal, use a warm grey palette and smaller photo"
        className="mt-3 text-xs"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void submitPrompt();
        }}
      />

      <div className="mt-2 flex flex-wrap gap-1.5">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setPrompt(ex)}
            className="rounded-full border border-border/70 px-2.5 py-1 text-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {ex.length > 42 ? `${ex.slice(0, 42)}…` : ex}
          </button>
        ))}
      </div>

      <Button
        className="mt-3 w-full"
        size="sm"
        onClick={submitPrompt}
        disabled={busy !== null}
      >
        {busy === "edit" ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
        )}
        Confirm change
      </Button>

      <div className="mt-4 border-t border-border/70 pt-3">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
          Start from a file
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Upload an existing CV (PDF, image, or text) and the AI fills every
          section for you.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.txt,.md,image/*"
          className="hidden"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <Button
          variant="secondary"
          size="sm"
          className="mt-2 w-full"
          onClick={() => fileRef.current?.click()}
          disabled={busy !== null}
        >
          {busy === "import" ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="mr-1.5 h-3.5 w-3.5" />
          )}
          Upload CV file
        </Button>
      </div>
    </div>
  );
}
