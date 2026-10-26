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

import { defaultCv, normalizeCv, type CvData } from "@/lib/cv-data";
import { printCv } from "@/lib/cv-export";
import { supabase } from "@/integrations/supabase/client";

const LOCAL_KEY = "cv-editor-draft";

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
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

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
      const { data: row } = await supabase
        .from("cvs")
        .select("data")
        .eq("user_id", user.id)
        .maybeSingle();
      if (row?.data && active) setCv(normalizeCv(row.data));
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(cv));
  }, [cv]);

  const save = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) {
      toast.info("Saved locally. Sign in to keep it in the cloud.");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("cvs")
      .upsert(
        { user_id: user.id, data: cv as unknown as never },
        { onConflict: "user_id" },
      );
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Saved to your account");
  }, [cv]);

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
    <div className="min-h-screen bg-background">
      <Toaster />
      <header className="print-hide sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div>
            <h1 className="text-sm font-medium uppercase tracking-[0.18em] text-foreground">
              CV Editor
            </h1>
            <p className="text-xs text-muted-foreground">
              {email ? `Signed in as ${email}` : "Working from a local draft"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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

      <main className="print-root mx-auto flex max-w-[1600px] flex-col-reverse gap-8 px-5 py-8 lg:flex-row">
        <section className="print-root min-w-0 flex-1 rounded-3xl bg-preview-bg p-6 shadow-xl lg:p-10">
          <div className="print-root overflow-x-auto pb-4">
            <div className="print-scale origin-top-left scale-[0.62] sm:scale-75 lg:scale-90 xl:scale-100">
              <CvDocument cv={cv} editable onChange={setCv} pageRefs={pageRefs} />
            </div>
          </div>
        </section>
        <aside className="print-hide w-full shrink-0 space-y-4 lg:w-[380px]">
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
