import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  EyeOff,
  ImagePlus,
  Plus,
  Trash2,
  Scissors,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { defaultCv, newId, type CvData, type Section } from "@/lib/cv-data";

type Props = { cv: CvData; onChange: (next: CvData) => void };

function move<T>(arr: T[], from: number, to: number) {
  if (to < 0 || to >= arr.length) return;
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item!);
}

export function ControlPanel({ cv, onChange }: Props) {
  const [openHidden, setOpenHidden] = useState<Record<string, boolean>>({});

  const edit = (fn: (draft: CvData) => void) => {
    const next: CvData = JSON.parse(JSON.stringify(cv));
    fn(next);
    onChange(next);
  };

  const sectionAt = (draft: CvData, id: string) =>
    draft.sections.find((s) => s.id === id) as Section;

  const IconBtn = ({
    onClick,
    label,
    children,
  }: {
    onClick: () => void;
    label: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="rounded-full border border-border/70 bg-card p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      {children}
    </button>
  );

  const HiddenBox = ({
    id,
    value,
    onSave,
  }: {
    id: string;
    value: string;
    onSave: (v: string) => void;
  }) => (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpenHidden((o) => ({ ...o, [id]: !o[id] }))}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
      >
        <EyeOff className="h-3 w-3" />
        Hidden keywords
      </button>
      {openHidden[id] ? (
        <>
          <Textarea
            value={value}
            onChange={(e) => onSave(e.target.value)}
            rows={5}
            className="mt-2 text-xs"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Invisible in the exported PDF — read by applicant tracking systems.
          </p>
        </>
      ) : null}
    </div>
  );

  const onPickPhoto = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      edit((d) => void (d.photoUrl = url));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-foreground">
          Photo
        </h2>
        <div className="mt-3 flex items-center gap-3">
          <img
            src={cv.photoUrl}
            alt="Current CV photo"
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary" size="sm">
              <label className="cursor-pointer">
                <ImagePlus className="mr-1.5 h-3.5 w-3.5" />
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onPickPhoto(e.target.files?.[0])}
                />
              </label>
            </Button>
            {cv.photoUrl !== defaultCv.photoUrl ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => edit((d) => void (d.photoUrl = defaultCv.photoUrl))}
              >
                Reset
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {cv.sections.map((section, si) => (
        <div key={section.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-foreground">
              {section.title}
            </h2>
            <div className="flex gap-1">
              <IconBtn
                label="Move section up"
                onClick={() => edit((d) => move(d.sections, si, si - 1))}
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </IconBtn>
              <IconBtn
                label="Move section down"
                onClick={() => edit((d) => move(d.sections, si, si + 1))}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </IconBtn>
            </div>
          </div>

          {section.kind === "summary" ? (
            <HiddenBox
              id={section.id}
              value={section.hidden}
              onSave={(v) =>
                edit((d) => {
                  const s = sectionAt(d, section.id);
                  if (s.kind === "summary") s.hidden = v;
                })
              }
            />
          ) : null}

          {section.kind === "entries" ? (
            <div className="mt-3 space-y-3">
              {section.entries.map((entry, ei) => (
                <div key={entry.id} className="rounded-xl bg-secondary/60 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-snug text-foreground">
                      {entry.title}
                      {entry.org ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          — {entry.org}
                        </span>
                      ) : null}
                    </p>
                    <div className="flex shrink-0 gap-1">
                      <IconBtn
                        label="Move up"
                        onClick={() =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") move(s.entries, ei, ei - 1);
                          })
                        }
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        label="Move down"
                        onClick={() =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") move(s.entries, ei, ei + 1);
                          })
                        }
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        label={entry.pageBreak ? "Remove page break" : "Start a new page here"}
                        onClick={() =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") {
                              const e = s.entries[ei]!;
                              e.pageBreak = !e.pageBreak;
                            }
                          })
                        }
                      >
                        <Scissors
                          className={`h-3.5 w-3.5 ${entry.pageBreak ? "text-foreground" : ""}`}
                        />
                      </IconBtn>
                      <IconBtn
                        label="Delete entry"
                        onClick={() =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") s.entries.splice(ei, 1);
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                  </div>

                  <ul className="mt-2 space-y-1">
                    {entry.bullets.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sage" />
                        <span className="flex-1 text-xs text-muted-foreground">{b}</span>
                        <span className="flex shrink-0 gap-1">
                          <IconBtn
                            label="Move bullet up"
                            onClick={() =>
                              edit((d) => {
                                const s = sectionAt(d, section.id);
                                if (s.kind === "entries")
                                  move(s.entries[ei]!.bullets, bi, bi - 1);
                              })
                            }
                          >
                            <ChevronUp className="h-3 w-3" />
                          </IconBtn>
                          <IconBtn
                            label="Move bullet down"
                            onClick={() =>
                              edit((d) => {
                                const s = sectionAt(d, section.id);
                                if (s.kind === "entries")
                                  move(s.entries[ei]!.bullets, bi, bi + 1);
                              })
                            }
                          >
                            <ChevronDown className="h-3 w-3" />
                          </IconBtn>
                          <IconBtn
                            label="Delete bullet"
                            onClick={() =>
                              edit((d) => {
                                const s = sectionAt(d, section.id);
                                if (s.kind === "entries")
                                  s.entries[ei]!.bullets.splice(bi, 1);
                              })
                            }
                          >
                            <Trash2 className="h-3 w-3" />
                          </IconBtn>
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-1 h-7 px-2 text-xs"
                    onClick={() =>
                      edit((d) => {
                        const s = sectionAt(d, section.id);
                        if (s.kind === "entries")
                          s.entries[ei]!.bullets.push("New bullet point");
                      })
                    }
                  >
                    <Plus className="mr-1 h-3 w-3" /> Bullet
                  </Button>

                  <HiddenBox
                    id={entry.id}
                    value={entry.hidden}
                    onSave={(v) =>
                      edit((d) => {
                        const s = sectionAt(d, section.id);
                        if (s.kind === "entries") s.entries[ei]!.hidden = v;
                      })
                    }
                  />
                </div>
              ))}

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    if (s.kind === "entries")
                      s.entries.push({
                        id: newId(),
                        title: "Role title",
                        org: "Organisation",
                        meta: "City, Country • Month Year – Month Year",
                        bullets: ["What you achieved"],
                        hidden: "",
                      });
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add entry
              </Button>
            </div>
          ) : null}

          {section.kind === "testimonials" ? (
            <div className="mt-3 space-y-2">
              {section.items.map((t, ti) => (
                <div
                  key={t.id}
                  className="flex items-start gap-2 rounded-xl bg-secondary/60 p-3"
                >
                  <p className="flex-1 text-xs text-muted-foreground">{t.author}</p>
                  <span className="flex shrink-0 gap-1">
                    <IconBtn
                      label="Move up"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "testimonials") move(s.items, ti, ti - 1);
                        })
                      }
                    >
                      <ChevronUp className="h-3 w-3" />
                    </IconBtn>
                    <IconBtn
                      label="Move down"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "testimonials") move(s.items, ti, ti + 1);
                        })
                      }
                    >
                      <ChevronDown className="h-3 w-3" />
                    </IconBtn>
                    <IconBtn
                      label="Delete testimonial"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "testimonials") s.items.splice(ti, 1);
                        })
                      }
                    >
                      <Trash2 className="h-3 w-3" />
                    </IconBtn>
                  </span>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    if (s.kind === "testimonials")
                      s.items.push({
                        id: newId(),
                        quote: "What they said about working with you.",
                        author: "Name — Role, Company",
                      });
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add testimonial
              </Button>
            </div>
          ) : null}

          {section.kind === "skills" ? (
            <div className="mt-3 space-y-2">
              {section.rows.map((r, ri) => (
                <div
                  key={r.id}
                  className="flex items-start gap-2 rounded-xl bg-secondary/60 p-3"
                >
                  <p className="flex-1 text-xs text-muted-foreground">{r.label}</p>
                  <span className="flex shrink-0 gap-1">
                    <IconBtn
                      label="Move up"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "skills") move(s.rows, ri, ri - 1);
                        })
                      }
                    >
                      <ChevronUp className="h-3 w-3" />
                    </IconBtn>
                    <IconBtn
                      label="Move down"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "skills") move(s.rows, ri, ri + 1);
                        })
                      }
                    >
                      <ChevronDown className="h-3 w-3" />
                    </IconBtn>
                    <IconBtn
                      label="Delete skill row"
                      onClick={() =>
                        edit((d) => {
                          const s = sectionAt(d, section.id);
                          if (s.kind === "skills") s.rows.splice(ri, 1);
                        })
                      }
                    >
                      <Trash2 className="h-3 w-3" />
                    </IconBtn>
                  </span>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    if (s.kind === "skills")
                      s.rows.push({ id: newId(), label: "Category", list: "Skill, Skill" });
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add skill row
              </Button>
              <HiddenBox
                id={`${section.id}-hidden`}
                value={section.hidden}
                onSave={(v) =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    if (s.kind === "skills") s.hidden = v;
                  })
                }
              />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
