import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  EyeOff,
  ImagePlus,
  Plus,
  Trash2,
  Scissors,
  MoveVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  defaultCv,
  newId,
  type Contact,
  type CvData,
  type Section,
} from "@/lib/cv-data";

type Props = { cv: CvData; onChange: (next: CvData) => void };

function move<T>(arr: T[], from: number, to: number) {
  if (to < 0 || to >= arr.length) return;
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item!);
}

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

const Field = ({
  id,
  label,
  children,
}: {
  id?: string;
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <Label
      htmlFor={id}
      className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
    >
      {label}
    </Label>
    <div className="mt-1.5">
      {id && React.isValidElement(children)
        ? React.cloneElement(children, { id } as Partial<unknown>)
        : children}
    </div>
  </div>
);

const HiddenBox = ({
  value,
  onSave,
}: {
  id?: string;
  value: string;
  onSave: (v: string) => void;
}) => {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
      >
        <EyeOff className="h-3 w-3" />
        Hidden keywords
      </button>
      {open ? (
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
};

const SPACE_STEPS = [0, 12, 24, 48, 96];
function nextSpace(v: number | undefined) {
  const i = SPACE_STEPS.indexOf(v ?? 0);
  return SPACE_STEPS[(i + 1) % SPACE_STEPS.length]!;
}

export function ControlPanel({ cv, onChange }: Props) {
  const edit = (fn: (draft: CvData) => void) => {
    const next: CvData = JSON.parse(JSON.stringify(cv));
    fn(next);
    onChange(next);
  };

  const sectionAt = (draft: CvData, id: string) =>
    draft.sections.find((s) => s.id === id) as Section;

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
      {/* ---------- Header ---------- */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-foreground">
          Header
        </h2>
        <div className="mt-3 space-y-3">
          <Field id="cv-name" label="Name">
            <Input
              value={cv.name}
              onChange={(e) => edit((d) => void (d.name = e.target.value))}
            />
          </Field>
          <Field id="cv-title" label="Job title">
            <Input
              value={cv.title}
              onChange={(e) => edit((d) => void (d.title = e.target.value))}
            />
          </Field>
          <Field label="Contact items">
            <div className="space-y-3">
              {cv.contact.map((c, i) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-border/60 bg-secondary/40 p-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <Input
                        value={c.label}
                        onChange={(e) =>
                          edit((d) => {
                            const item = d.contact[i];
                            if (item) item.label = e.target.value;
                          })
                        }
                        placeholder="Label"
                        className="h-8 text-sm"
                      />
                      <Input
                        value={c.href}
                        onChange={(e) =>
                          edit((d) => {
                            const item = d.contact[i];
                            if (item) item.href = e.target.value;
                          })
                        }
                        placeholder="https://… or mailto:…"
                        className="h-8 text-sm"
                      />
                      {i > 0 && (
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            checked={!!c.breakBefore}
                            onChange={(e) =>
                              edit((d) => {
                                const item = d.contact[i];
                                if (item) item.breakBefore = e.target.checked;
                              })
                            }
                          />
                          Start on a new line
                        </label>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Style
                          </Label>
                          <select
                            value={c.variant}
                            onChange={(e) =>
                              edit((d) => {
                                const item = d.contact[i];
                                if (item)
                                  item.variant = e.target.value as Contact["variant"];
                              })
                            }
                            className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                          >
                            <option value="text">Plain text</option>
                            <option value="link">Clickable link</option>
                            <option value="pill">Pill button</option>
                          </select>
                        </div>
                        <div>
                          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Icon
                          </Label>
                          <select
                            value={c.icon ?? ""}
                            onChange={(e) =>
                              edit((d) => {
                                const item = d.contact[i];
                                if (item) {
                                  const val = e.target.value;
                                  item.icon = val
                                    ? (val as "globe" | "linkedin" | "mail" | "phone")
                                    : null;

                                }
                              })
                            }
                            className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                          >
                            <option value="">None</option>
                            <option value="globe">Website</option>
                            <option value="linkedin">LinkedIn</option>
                            <option value="mail">Email</option>
                            <option value="phone">Phone</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <IconBtn
                        label="Move up"
                        onClick={() =>
                          edit((d) => move(d.contact, i, i - 1))
                        }
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        label="Move down"
                        onClick={() =>
                          edit((d) => move(d.contact, i, i + 1))
                        }
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn
                        label="Remove contact item"
                        onClick={() =>
                          edit((d) => void d.contact.splice(i, 1))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={() =>
                  edit((d) =>
                    d.contact.push({
                      id: newId(),
                      label: "New contact",
                      href: "",
                      icon: null,
                      variant: "text",
                    })
                  )
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add contact
              </Button>
            </div>
          </Field>
        </div>
      </div>

      {/* ---------- Photo ---------- */}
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
        <PhotoSizeWarning
          url={cv.photoUrl}
          onCompress={(url) => edit((d) => void (d.photoUrl = url))}
        />
      </div>

      {/* ---------- Sections ---------- */}
      {cv.sections.map((section, si) => (
        <div key={section.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <Input
              value={section.title}
              onChange={(e) =>
                edit((d) => {
                  const s = sectionAt(d, section.id);
                  s.title = e.target.value;
                })
              }
              className="h-8 text-xs font-medium uppercase tracking-[0.12em]"
            />
            <div className="flex shrink-0 gap-1">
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
              <IconBtn
                label={section.pageBreak ? "Remove page break" : "Start this section on a new page"}
                onClick={() =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    s.pageBreak = !s.pageBreak;
                  })
                }
              >
                <Scissors className={`h-3.5 w-3.5 ${section.pageBreak ? "text-foreground" : ""}`} />
              </IconBtn>
              <IconBtn
                label={`Space above: ${section.spaceBefore ?? 0}px (click to change)`}
                onClick={() =>
                  edit((d) => {
                    const s = sectionAt(d, section.id);
                    s.spaceBefore = nextSpace(s.spaceBefore);
                  })
                }
              >
                <MoveVertical className={`h-3.5 w-3.5 ${section.spaceBefore ? "text-foreground" : ""}`} />
              </IconBtn>
              <IconBtn
                label="Remove section"
                onClick={() => {
                  if (!window.confirm(`Remove the "${section.title}" section?`)) return;
                  edit((d) => {
                    d.sections = d.sections.filter((s) => s.id !== section.id);
                  });
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </IconBtn>
            </div>
          </div>

          {section.kind === "summary" ? (
            <div className="mt-3 space-y-3">
              <Field id={`summary-${section.id}`} label="Summary text">
                <Textarea
                  value={section.text}
                  onChange={(e) =>
                    edit((d) => {
                      const s = sectionAt(d, section.id);
                      if (s.kind === "summary") s.text = e.target.value;
                    })
                  }
                  rows={5}
                  className="text-sm"
                />
              </Field>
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
            </div>
          ) : null}

          {section.kind === "entries" ? (
            <div className="mt-3 space-y-3">
              {section.entries.map((entry, ei) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-border/60 bg-secondary/40 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={entry.title}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "entries") s.entries[ei]!.title = e.target.value;
                            })
                          }
                          placeholder="Role title"
                          className="h-8 text-sm"
                        />
                        <Input
                          value={entry.org}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "entries") s.entries[ei]!.org = e.target.value;
                            })
                          }
                          placeholder="Organisation"
                          className="h-8 text-sm"
                        />
                      </div>
                      <Input
                        value={entry.meta}
                        onChange={(e) =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") s.entries[ei]!.meta = e.target.value;
                          })
                        }
                        placeholder="Location • Start – End"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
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
                        label={`Space above: ${entry.spaceBefore ?? 0}px (click to change)`}
                        onClick={() =>
                          edit((d) => {
                            const s = sectionAt(d, section.id);
                            if (s.kind === "entries") {
                              const e = s.entries[ei]!;
                              e.spaceBefore = nextSpace(e.spaceBefore);
                            }
                          })
                        }
                      >
                        <MoveVertical
                          className={`h-3.5 w-3.5 ${entry.spaceBefore ? "text-foreground" : ""}`}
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

                  <div className="mt-3 space-y-2">
                    {entry.bullets.map((b, bi) => (
                      <div key={bi} className="flex items-start gap-2">
                        <Textarea
                          value={b}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "entries")
                                s.entries[ei]!.bullets[bi] = e.target.value;
                            })
                          }
                          rows={2}
                          className="flex-1 text-xs"
                        />
                        <div className="flex flex-col gap-1">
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
                        </div>
                      </div>
                    ))}
                  </div>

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
            <div className="mt-3 space-y-3">
              {section.items.map((t, ti) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-border/60 bg-secondary/40 p-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex flex-1 flex-col gap-2">
                      <Field id={`quote-${t.id}`} label="Quote">
                        <Textarea
                          value={t.quote}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "testimonials") {
                                const it = s.items.find((x) => x.id === t.id);
                                if (it) it.quote = e.target.value;
                              }
                            })
                          }
                          rows={4}
                          className="text-xs"
                          placeholder="What they said about working with you."
                        />
                      </Field>
                      <Field id={`author-${t.id}`} label="Author">
                        <Input
                          value={t.author}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "testimonials") {
                                const it = s.items.find((x) => x.id === t.id);
                                if (it) it.author = e.target.value;
                              }
                            })
                          }
                          placeholder="Name — Role, Company"
                          className="h-8 text-xs"
                        />
                      </Field>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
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
                    </div>
                  </div>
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
            <div className="mt-3 space-y-3">
              {section.rows.map((r, ri) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-border/60 bg-secondary/40 p-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex flex-1 flex-col gap-2">
                      <Field id={`skill-label-${r.id}`} label="Category">
                        <Input
                          value={r.label}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "skills") {
                                const row = s.rows.find((x) => x.id === r.id);
                                if (row) row.label = e.target.value;
                              }
                            })
                          }
                          placeholder="Category"
                          className="h-8 text-sm"
                        />
                      </Field>
                      <Field id={`skill-list-${r.id}`} label="Skills">
                        <Textarea
                          value={r.list}
                          onChange={(e) =>
                            edit((d) => {
                              const s = sectionAt(d, section.id);
                              if (s.kind === "skills") {
                                const row = s.rows.find((x) => x.id === r.id);
                                if (row) row.list = e.target.value;
                              }
                            })
                          }
                          placeholder="Skill, Skill, Skill"
                          rows={2}
                          className="text-xs"
                        />
                      </Field>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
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
                    </div>
                  </div>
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
      <div className="rounded-2xl border border-dashed border-border bg-card p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Add a section
        </p>
        <div className="flex flex-wrap gap-2">
          {SECTION_TEMPLATES.map((t) => (
            <Button
              key={t.label}
              variant="outline"
              size="sm"
              onClick={() =>
                edit((d) => {
                  d.sections.push(t.make());
                })
              }
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> {t.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

const SECTION_TEMPLATES: { label: string; make: () => Section }[] = [
  { label: "Text / Summary", make: () => ({ id: newId(), kind: "summary", title: "About", text: "Write something here.", hidden: "" }) },
  { label: "Experience", make: () => ({ id: newId(), kind: "entries", title: "Experience", entries: [{ id: newId(), title: "Job title", org: "Company", meta: "City · 2024 – Present", bullets: ["What you achieved."], hidden: "" }] }) },
  { label: "Education", make: () => ({ id: newId(), kind: "entries", title: "Education", entries: [{ id: newId(), title: "Degree", org: "School", meta: "Year", bullets: [], hidden: "" }] }) },
  { label: "Testimonials", make: () => ({ id: newId(), kind: "testimonials", title: "Testimonials", items: [{ id: newId(), quote: "A kind word about your work.", author: "Name, Role" }] }) },
  { label: "Skills", make: () => ({ id: newId(), kind: "skills", title: "Skills", rows: [{ id: newId(), label: "Skills", list: "Skill one, Skill two" }], hidden: "" }) },
];

const PHOTO_LIMIT = 300 * 1024;

function dataUrlBytes(url: string) {
  if (!url.startsWith("data:")) return 0;
  return Math.floor(((url.length - url.indexOf(",") - 1) * 3) / 4);
}

async function compressImage(url: string, maxSide = 600, quality = 0.82): Promise<string> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return url;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", quality);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality);
}

async function toDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) return url;
  const blob = await (await fetch(url)).blob();
  return await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}

function PhotoSizeWarning({ url, onCompress }: { url: string; onCompress: (u: string) => void }) {
  const [busy, setBusy] = React.useState(false);
  const [remoteBytes, setRemoteBytes] = React.useState(0);
  React.useEffect(() => {
    setRemoteBytes(0);
    if (!url || url.startsWith("data:")) return;
    let active = true;
    fetch(url)
      .then((r) => r.blob())
      .then((b) => active && setRemoteBytes(b.size))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url]);
  const bytes = url.startsWith("data:") ? dataUrlBytes(url) : remoteBytes;
  if (bytes <= PHOTO_LIMIT) return null;
  const kb = Math.round(bytes / 1024);
  return (
    <div className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-foreground">
      <p>
        This photo is large ({kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`}) and will make
        your CV file heavy.
      </p>
      <Button
        size="sm"
        variant="secondary"
        className="mt-2"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const src = await toDataUrl(url);
            let out = await compressImage(src);
            if (dataUrlBytes(out) > PHOTO_LIMIT) out = await compressImage(out, 400, 0.7);
            onCompress(out);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Compressing…" : "Compress photo"}
      </Button>
    </div>
  );
}
