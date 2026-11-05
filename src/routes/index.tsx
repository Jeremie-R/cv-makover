import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, LogIn, LogOut, RotateCcw, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { CvDocument } from "@/components/cv/CvDocument";
import { ControlPanel } from "@/components/cv/ControlPanel";
import { AiPanel } from "@/components/cv/AiPanel";
import { ThemePanel } from "@/components/cv/ThemePanel";

import { CvLibrary, type CvFile } from "@/components/cv/CvLibrary";
import { FolderOpen, FileCode } from "lucide-react";
import { blankCv, defaultCv, normalizeCv, type CvData } from "@/lib/cv-data";
import { printCv, downloadCvHtml } from "@/lib/cv-export";
import { supabase } from "@/integrations/supabase/client";

const LOCAL_KEY = "cv-editor-draft";
const CURRENT_KEY = "cv-editor-current-id";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CV Editor — Jeremie Roberrini" },
      {
        name: "description",
        content:
          "Edit and export Jeremie Roberrini's product design CV as a print-ready, ATS-friendly PDF.",
      },
      { property: "og:title", content: "CV Editor — Jeremie Roberrini" },
      {
        property: "og:description",
        content:
          "Edit and export Jeremie Roberrini's product design CV as a print-ready, ATS-friendly PDF.",
      },
    ],
  }),
  component: CvEditor,
});

function CvEditor() {
  const [cv, setCv] = useState<CvData>(defaultCv);
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [files, setFiles] = useState<CvFile[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const refreshFiles = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from("cvs")
      .select("id,name,updated_at")
      .eq("user_id", uid)
      .order("updated_at", { ascending: false });
    setFiles(data ?? []);
    return data ?? [];
  }, []);

  const openCv = useCallback(async (id: string) => {
    const { data: row, error } = await supabase.from("cvs").select("id,data").eq("id", id).maybeSingle();
    if (error || !row) {
      toast.error("Couldn't open that CV");
      return;
    }
    setCv(normalizeCv(row.data));
    setCurrentId(row.id);
    localStorage.setItem(CURRENT_KEY, row.id);
    setLibraryOpen(false);
  }, []);

  // Load: cloud copy when signed in, otherwise the local draft.
  useEffect(() => {
    let active = true;
    (async () => {
      const local = localStorage.getItem(LOCAL_KEY);
      if (local && active) {
        try {
          setCv(normalizeCv(JSON.parse(local)));
        } catch {
          /* ignore malformed draft */
        }
      }
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user || !active) return;
      setEmail(user.email ?? null);
      setUserId(user.id);
      const list = await refreshFiles(user.id);
      if (!active || list.length === 0) return;
      const preferred = localStorage.getItem(CURRENT_KEY);
      const pick = list.find((f) => f.id === preferred) ?? list[0];
      if (pick) await openCv(pick.id);
    })();
    return () => {
      active = false;
    };
  }, [refreshFiles, openCv]);

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(cv));
  }, [cv]);

  const createFile = useCallback(
    async (data: CvData, name: string) => {
      if (!userId) return;
      const { data: row, error } = await supabase
        .from("cvs")
        .insert({ user_id: userId, name, data: data as unknown as never })
        .select("id")
        .single();
      if (error || !row) {
        toast.error(error?.message ?? "Couldn't create CV");
        return;
      }
      setCv(normalizeCv(data));
      setCurrentId(row.id);
      localStorage.setItem(CURRENT_KEY, row.id);
      await refreshFiles(userId);
      setLibraryOpen(false);
      toast.success(`Created "${name}"`);
    },
    [userId, refreshFiles],
  );

  const save = useCallback(async () => {
    if (!userId) {
      toast.info("Saved locally. Sign in to keep it in the cloud.");
      return;
    }
    if (!currentId) {
      await createFile(cv, cv.name ? `${cv.name} CV` : "My CV");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("cvs")
      .update({ data: cv as unknown as never })
      .eq("id", currentId);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Saved to your account");
      refreshFiles(userId);
    }
  }, [cv, userId, currentId, createFile, refreshFiles]);

  const duplicate = useCallback(
    async (id: string) => {
      const { data: row } = await supabase.from("cvs").select("name,data").eq("id", id).maybeSingle();
      if (!row) return;
      const data = id === currentId ? cv : normalizeCv(row.data);
      await createFile(data, `${row.name} (copy)`);
    },
    [cv, currentId, createFile],
  );

  const rename = useCallback(
    async (id: string, name: string) => {
      const { error } = await supabase.from("cvs").update({ name }).eq("id", id);
      if (error) toast.error(error.message);
      else if (userId) refreshFiles(userId);
    },
    [userId, refreshFiles],
  );

  const remove = useCallback(
    async (id: string) => {
      const { error } = await supabase.from("cvs").delete().eq("id", id);
      if (error) {
        toast.error(error.message);
        return;
      }
      if (!userId) return;
      const list = await refreshFiles(userId);
      if (id === currentId && list[0]) await openCv(list[0].id);
      toast.success("CV deleted");
    },
    [userId, currentId, refreshFiles, openCv],
  );

  const currentName = files.find((f) => f.id === currentId)?.name;

  const download = useCallback(async () => {
    setExporting(true);
    try {
      await printCv();
      toast.info('Choose "Save as PDF" in the print dialog');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background lg:h-screen lg:overflow-hidden">
      <Toaster />
      <CvLibrary
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        files={files}
        currentId={currentId}
        onOpen={openCv}
        onNew={() => createFile(blankCv(), "Untitled CV")}
        onDuplicate={duplicate}
        onRename={rename}
        onDelete={remove}
      />
      <header className="print-hide sticky top-0 z-20 shrink-0 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div>
            <h1 className="text-sm font-medium uppercase tracking-[0.18em] text-foreground">
              CV Editor{currentName ? ` · ${currentName}` : ""}
            </h1>
            <p className="text-xs text-muted-foreground">
              {email ? `Signed in as ${email}` : "Working from a local draft"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {email && (
              <Button variant="outline" size="sm" onClick={() => setLibraryOpen(true)}>
                <FolderOpen className="mr-1.5 h-3.5 w-3.5" /> My CVs ({files.length})
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCv(defaultCv);
                toast.success("Reset to the original CV");
              }}
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
            </Button>
            {email ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await supabase.auth.signOut();
                  setEmail(null);
                  setUserId(null);
                  setFiles([]);
                  setCurrentId(null);
                  toast.success("Signed out");
                }}
              >
                <LogOut className="mr-1.5 h-3.5 w-3.5" /> Sign out
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth">
                  <LogIn className="mr-1.5 h-3.5 w-3.5" /> Sign in
                </Link>
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={save} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-3.5 w-3.5" />
              )}
              Save
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await downloadCvHtml(`${(currentName ?? cv.name ?? "CV").replace(/[^\w-]+/g, "_")}.html`);
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Export failed");
                }
              }}
            >
              <FileCode className="mr-1.5 h-3.5 w-3.5" /> HTML
            </Button>
            <Button size="sm" onClick={download} disabled={exporting}>
              {exporting ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="mr-1.5 h-3.5 w-3.5" />
              )}
              Download PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="print-root mx-auto flex w-full max-w-[1600px] flex-col-reverse gap-8 px-5 py-8 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-8 lg:overflow-hidden lg:pb-6">
        <section className="print-root min-w-0 flex-1 rounded-3xl bg-preview-bg p-6 shadow-xl lg:h-full lg:overflow-y-auto lg:p-10">
          <div className="print-root overflow-x-auto pb-4">
            <div className="print-scale origin-top-left scale-[0.62] sm:scale-75 lg:scale-90 xl:scale-100">
              <CvDocument cv={cv} editable onChange={setCv} pageRefs={pageRefs} />
            </div>
          </div>
        </section>
        <aside className="print-hide w-full shrink-0 space-y-4 lg:h-full lg:w-[380px] lg:overflow-y-auto lg:pr-1.5">

          <AiPanel cv={cv} onChange={setCv} />
          <ThemePanel cv={cv} onChange={setCv} />
          <p className="text-xs text-muted-foreground">
            Click any text on the page to edit it. Use the controls below to add,
            remove, reorder, and manage hidden keywords.
          </p>
          <ControlPanel cv={cv} onChange={setCv} />
        </aside>

      </main>
    </div>
  );
}
