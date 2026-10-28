import * as React from "react";
import { ChevronDown, Palette } from "lucide-react";
import { DEFAULT_THEME, type CvData, type CvLayout, type CvTheme } from "@/lib/cv-data";
import { cn } from "@/lib/utils";

type Props = { cv: CvData; onChange: (next: CvData) => void };

/* Swatches below are user-selectable CV content colours, not app UI tokens. */

const LAYOUT_OPTIONS: { id: CvLayout; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "photoLeft", label: "Photo left" },
  { id: "centered", label: "Centered" },
  { id: "sidebar", label: "Sidebar" },
];

export const FONT_OPTIONS = [
  { name: "Jost", kind: "Modern sans", stack: '"Jost", "Helvetica Neue", Arial, sans-serif' },
  { name: "Space Grotesk", kind: "Technical sans", stack: '"Space Grotesk", Arial, sans-serif' },
  { name: "Libre Baskerville", kind: "Classic serif", stack: '"Libre Baskerville", Georgia, serif' },
  { name: "Fraunces", kind: "Editorial serif", stack: '"Fraunces", Georgia, serif' },
  { name: "Syne", kind: "Fun display", stack: '"Syne", Arial, sans-serif' },
  { name: "IBM Plex Mono", kind: "Mono", stack: '"IBM Plex Mono", ui-monospace, monospace' },
];

type Palette = Pick<
  CvTheme,
  "paper" | "headerBg" | "ink" | "body" | "muted" | "rule" | "accent" | "highlight"
>;

const PALETTES: { name: string; colors: Palette }[] = [
  {
    name: "Citric",
    colors: {
      paper: DEFAULT_THEME.paper,
      headerBg: DEFAULT_THEME.headerBg,
      ink: DEFAULT_THEME.ink,
      body: DEFAULT_THEME.body,
      muted: DEFAULT_THEME.muted,
      rule: DEFAULT_THEME.rule,
      accent: DEFAULT_THEME.accent,
      highlight: DEFAULT_THEME.highlight,
    },
  },
  {
    name: "Navy",
    colors: { paper: "#FFFFFF", headerBg: "#EEF1F6", ink: "#14213D", body: "#3B4558", muted: "#7A8496", rule: "#D9DEE7", accent: "#1F4E99", highlight: "#9DB8E8" },
  },
  {
    name: "Terracotta",
    colors: { paper: "#FFFCF8", headerBg: "#F5E9DF", ink: "#3A2018", body: "#5A4038", muted: "#9A8075", rule: "#E8D8CC", accent: "#B4532A", highlight: "#E9A57E" },
  },
  {
    name: "Mono",
    colors: { paper: "#FFFFFF", headerBg: "#F2F2F2", ink: "#111111", body: "#3A3A3A", muted: "#808080", rule: "#DDDDDD", accent: "#111111", highlight: "#111111" },
  },
  {
    name: "Plum",
    colors: { paper: "#FFFFFF", headerBg: "#F4EEF4", ink: "#2E1A33", body: "#4D3C52", muted: "#8E7F93", rule: "#E3D9E5", accent: "#7A2E73", highlight: "#F2B5D4" },
  },
  {
    name: "Forest",
    colors: { paper: "#FBFBF7", headerBg: "#1F3A2E", ink: "#1F3A2E", body: "#3D4A42", muted: "#7E8A82", rule: "#DAD9CF", accent: "#C7862E", highlight: "#C7862E" },
  },
];

const DENSITY = [
  { name: "Compact", v: { sectionGap: 16, jobGap: 8, pageMargin: 12, baseFontSize: 11.5 } },
  { name: "Normal", v: { sectionGap: DEFAULT_THEME.sectionGap, jobGap: DEFAULT_THEME.jobGap, pageMargin: DEFAULT_THEME.pageMargin, baseFontSize: DEFAULT_THEME.baseFontSize } },
  { name: "Airy", v: { sectionGap: 40, jobGap: 22, pageMargin: 24, baseFontSize: 12.5 } },
];

const COLOR_FIELDS: { key: keyof Palette; label: string }[] = [
  { key: "paper", label: "Page" },
  { key: "headerBg", label: "Header" },
  { key: "ink", label: "Headings" },
  { key: "body", label: "Body text" },
  { key: "muted", label: "Secondary" },
  { key: "rule", label: "Lines" },
  { key: "accent", label: "Links / accent" },
  { key: "highlight", label: "Side bars" },
];

function LayoutThumb({ id }: { id: CvLayout }) {
  const bar = "bg-muted-foreground/40";
  const dot = "h-3 w-3 shrink-0 rounded-full bg-foreground/60";
  const lines = (
    <div className="space-y-0.5 px-1.5 pt-1">
      {[90, 70, 85, 60].map((w) => (
        <div key={w} className={cn("h-[2px]", bar)} style={{ width: `${w}%` }} />
      ))}
    </div>
  );
  if (id === "sidebar")
    return (
      <div className="flex h-full">
        <div className="flex w-[35%] flex-col items-center gap-1 bg-muted pt-1.5">
          <div className={dot} />
          <div className={cn("h-[2px] w-3/4", bar)} />
          <div className={cn("h-[2px] w-1/2", bar)} />
        </div>
        <div className="flex-1">{lines}</div>
      </div>
    );
  return (
    <div className="h-full">
      <div
        className={cn(
          "flex gap-1 bg-muted px-1.5 py-1.5",
          id === "centered" && "flex-col items-center",
          id === "photoLeft" && "flex-row-reverse justify-end",
          id === "classic" && "justify-between",
        )}
      >
        <div className={cn("space-y-0.5", id === "centered" ? "order-2 w-2/3" : "w-1/2")}>
          <div className={cn("h-[3px]", bar)} />
          <div className={cn("h-[2px] w-2/3", bar, id === "centered" && "mx-auto")} />
        </div>
        <div className={dot} />
      </div>
      {lines}
    </div>
  );
}

function Expander({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-[11px] text-muted-foreground hover:text-foreground"
      >
        {title}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="mt-2">{children}</div> : null}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-[11px] text-muted-foreground">
      <span className="flex justify-between">
        {label} <span className="tabular-nums text-foreground">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
    </label>
  );
}

function OptionCard({
  active,
  onClick,
  label,
  hint,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg border p-2 text-left transition",
        active ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-foreground/40",
      )}
    >
      <div className="rounded bg-background p-1.5">{children}</div>
      <div className="mt-1.5 text-[11px] text-foreground">{label}</div>
      {hint ? <div className="text-[10px] leading-tight text-muted-foreground">{hint}</div> : null}
    </button>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-4 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </div>
  );
}

export function ThemePanel({ cv, onChange }: Props) {
  const theme: CvTheme = { ...DEFAULT_THEME, ...(cv.theme ?? {}) };
  const patch = (p: Partial<CvTheme>) => onChange({ ...cv, theme: { ...theme, ...p } });
  const activePalette = PALETTES.find((p) =>
    COLOR_FIELDS.every((f) => p.colors[f.key].toLowerCase() === theme[f.key].toLowerCase()),
  );

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-foreground">
        <Palette className="h-3.5 w-3.5" /> Theme
      </h2>

      <Label>Layout</Label>
      <div className="grid grid-cols-4 gap-2">
        {LAYOUT_OPTIONS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => patch({ layout: l.id })}
            className="group text-center"
          >
            <div
              className={cn(
                "aspect-[210/297] overflow-hidden rounded-md border bg-background transition",
                theme.layout === l.id
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border group-hover:border-foreground/40",
              )}
            >
              <LayoutThumb id={l.id} />
            </div>
            <div className="mt-1 text-[10px] text-muted-foreground">{l.label}</div>
          </button>
        ))}
      </div>

      {theme.layout === "sidebar" ? (
        <label className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={theme.sidebarSkills}
            onChange={(e) => patch({ sidebarSkills: e.target.checked })}
            className="accent-primary"
          />
          Show skills as tags in the sidebar
        </label>
      ) : null}

      <Label>Density</Label>
      <div className="grid grid-cols-3 gap-2">
        {DENSITY.map((d) => {
          const active = theme.sectionGap === d.v.sectionGap && theme.jobGap === d.v.jobGap && theme.pageMargin === d.v.pageMargin;
          return (
            <button
              key={d.name}
              type="button"
              onClick={() => patch(d.v)}
              className={cn(
                "rounded-lg border px-2 py-1.5 text-[11px] transition",
                active ? "border-primary bg-accent text-foreground" : "border-border text-muted-foreground hover:border-foreground/40",
              )}
            >
              {d.name}
            </button>
          );
        })}
      </div>

      <Label>Job entries</Label>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: "stacked", label: "Stacked", hint: "Title, then dates & bullets" },
            { id: "split", label: "Two columns", hint: "Dates & company on the left" },
          ] as const
        ).map((o) => (
          <OptionCard
            key={o.id}
            active={theme.entryStyle === o.id}
            onClick={() => patch({ entryStyle: o.id })}
            label={o.label}
            hint={o.hint}
          >
            {o.id === "split" ? (
              <div className="flex gap-1.5">
                <div className="w-1/3 space-y-0.5">
                  <div className="h-[3px] bg-foreground/50" />
                  <div className="h-[2px] w-2/3 bg-muted-foreground/40" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <div className="h-[3px] w-3/4 bg-foreground/50" />
                  <div className="h-[2px] bg-muted-foreground/40" />
                  <div className="h-[2px] w-5/6 bg-muted-foreground/40" />
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <div className="h-[3px] w-1/2 bg-foreground/50" />
                  <div className="h-[2px] w-1/4 bg-muted-foreground/40" />
                </div>
                <div className="h-[2px] bg-muted-foreground/40" />
                <div className="h-[2px] w-5/6 bg-muted-foreground/40" />
              </div>
            )}
          </OptionCard>
        ))}
      </div>

      <Label>Section style</Label>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: "line", label: "Minimal" },
            { id: "strong", label: "Strong rules" },
            { id: "boxed", label: "Boxed" },
          ] as const
        ).map((o) => (
          <OptionCard
            key={o.id}
            active={theme.sectionStyle === o.id}
            onClick={() => patch({ sectionStyle: o.id })}
            label={o.label}
          >
            {o.id === "boxed" ? (
              <div className="space-y-1">
                <div className="h-2 bg-foreground/70" />
                <div className="h-3 border border-muted-foreground/40" />
              </div>
            ) : (
              <div className="space-y-1">
                <div className="h-[3px] w-1/2 bg-foreground/50" />
                <div className={o.id === "strong" ? "h-[3px] bg-foreground/80" : "h-px bg-muted-foreground/40"} />
                <div className="h-[2px] w-5/6 bg-muted-foreground/40" />
              </div>
            )}
          </OptionCard>
        ))}
      </div>

      <Label>Typeface</Label>
      <div className="grid grid-cols-2 gap-2">
        {FONT_OPTIONS.map((f) => (
          <button
            key={f.name}
            type="button"
            onClick={() => patch({ fontFamily: f.stack })}
            className={cn(
              "rounded-lg border px-2.5 py-2 text-left transition",
              theme.fontFamily === f.stack
                ? "border-primary bg-accent"
                : "border-border hover:border-foreground/40",
            )}
          >
            <div className="text-lg leading-none text-foreground" style={{ fontFamily: f.stack }}>
              Aa
            </div>
            <div className="mt-1 truncate text-[11px] text-foreground">{f.name}</div>
            <div className="text-[10px] text-muted-foreground">{f.kind}</div>
          </button>
        ))}
      </div>

      <Label>Colour</Label>
      <div className="grid grid-cols-3 gap-2">
        {PALETTES.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => patch(p.colors)}
            className={cn(
              "rounded-lg border p-1.5 text-left transition",
              activePalette?.name === p.name
                ? "border-primary ring-2 ring-primary/30"
                : "border-border hover:border-foreground/40",
            )}
          >
            <div className="flex h-5 overflow-hidden rounded">
              {[p.colors.headerBg, p.colors.ink, p.colors.accent, p.colors.highlight].map((c, i) => (
                <div key={i} className="flex-1" style={{ background: c }} />
              ))}
            </div>
            <div className="mt-1 text-[10px] text-muted-foreground">{p.name}</div>
          </button>
        ))}
      </div>

      <Expander title={activePalette ? "Customize your own colours" : "Custom colours (active)"}>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {COLOR_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <input
                type="color"
                value={theme[f.key]}
                onChange={(e) => patch({ [f.key]: e.target.value })}
                className="h-6 w-6 shrink-0 cursor-pointer rounded border border-border bg-transparent p-0"
              />
              {f.label}
            </label>
          ))}
        </div>
      </Expander>

      <Expander title="Fine-tune type, spacing & photo">
        <div className="space-y-2">
          <Slider label="Body size" value={theme.baseFontSize} min={9} max={15} step={0.5} onChange={(v) => patch({ baseFontSize: v })} />
          <Slider label="Name size" value={theme.nameSize} min={20} max={52} onChange={(v) => patch({ nameSize: v })} />
          <Slider label="Job title size" value={theme.titleSize} min={10} max={24} onChange={(v) => patch({ titleSize: v })} />
          <Slider label="Space between jobs" value={theme.jobGap} min={4} max={40} onChange={(v) => patch({ jobGap: v })} />
          <Slider label="Page margins (mm)" value={theme.pageMargin} min={8} max={30} onChange={(v) => patch({ pageMargin: v })} />
          <Slider label="Section spacing" value={theme.sectionGap} min={10} max={56} onChange={(v) => patch({ sectionGap: v })} />
          <Slider label="Photo size" value={theme.photoSize} min={48} max={220} onChange={(v) => patch({ photoSize: v })} />
          <Slider label="Photo roundness" value={theme.photoRadius} min={0} max={50} onChange={(v) => patch({ photoRadius: v })} />
          <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <input
              type="checkbox"
              checked={theme.uppercaseTitles}
              onChange={(e) => patch({ uppercaseTitles: e.target.checked })}
              className="accent-primary"
            />
            Uppercase section titles
          </label>
          <button
            type="button"
            onClick={() => patch({ ...DEFAULT_THEME })}
            className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            Reset theme to default
          </button>
        </div>
      </Expander>
    </div>
  );
}
