import * as React from "react";
import { Editable } from "./Editable";
import { DEFAULT_THEME, type Contact, type CvData, type Entry, type Section } from "@/lib/cv-data";
import photo from "@/assets/jeremie_citric.png.asset.json";
import { Globe, Linkedin, Mail, Phone } from "lucide-react";

type Props = {
  cv: CvData;
  editable: boolean;
  onChange: (next: CvData) => void;
  pageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
};

type Block = { key: string; node: React.ReactNode };

export function CvDocument({ cv, editable, onChange, pageRefs }: Props) {
  const theme = { ...DEFAULT_THEME, ...(cv.theme ?? {}) };
  const PAPER = theme.paper;
  const BEIGE = theme.headerBg;
  const INK = theme.ink;
  const BODY = theme.body;
  const MUTED = theme.muted;
  const RULE = theme.rule;
  const CITRIC = theme.highlight;
  const ACCENT = theme.accent;
  const layout = theme.layout ?? "classic";
  const centered = layout === "centered";
  const sidebar = layout === "sidebar";
  const boxed = theme.sectionStyle === "boxed";
  const strong = theme.sectionStyle === "strong";
  const split = theme.entryStyle === "split";
  const skillsInSidebar = sidebar && theme.sidebarSkills;
  const itemBox: React.CSSProperties = boxed
    ? { border: `1px solid ${RULE}`, padding: "12px 14px", marginBottom: Math.round(theme.jobGap * 0.66) }
    : {};

  const set = (fn: (draft: CvData) => void) => {
    const next: CvData = JSON.parse(JSON.stringify(cv));
    fn(next);
    onChange(next);
  };


  const updateSection = (id: string, fn: (s: Section) => void) =>
    set((d) => {
      const s = d.sections.find((x) => x.id === id);
      if (s) fn(s);
    });

  const Hidden = ({ text }: { text: string }) =>
    text ? <span className="cv-hidden-layer">{text}</span> : null;

  const iconMap = {
    globe: Globe,
    linkedin: Linkedin,
    mail: Mail,
    phone: Phone,
  };

  const ContactItem = ({
    contact,
    index,
  }: {
    contact: Contact;
    index: number;
  }) => {
    const setContact = (fn: (c: Contact) => void) =>
      set((d) => {
        const c = d.contact[index];
        if (c) fn(c);
      });
    const Icon = contact.icon ? iconMap[contact.icon] : null;
    const label = (
      <Editable
        value={contact.label}
        editable={editable}
        onChange={(v) => setContact((c) => void (c.label = v))}
        as="span"
        className="outline-none"
      />
    );
    const common: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      fontSize: 10.5,
      lineHeight: 1.5,
    };
    const iconNode = Icon ? (
      <Icon size={12} strokeWidth={2} />
    ) : null;

    if (contact.variant === "text" || !contact.href) {
      return (
        <span style={{ ...common, color: BODY }}>
          {iconNode}
          {label}
        </span>
      );
    }

    const isPill = contact.variant === "pill";
    const style: React.CSSProperties = isPill
      ? {
          ...common,
          color: INK,
          background: PAPER,
          borderRadius: 999,
          padding: "3px 10px",
          fontWeight: 500,
          textDecoration: "none",
          borderBottom: "none",
        }
      : {
          ...common,
          color: ACCENT,
          textDecoration: "none",
          borderBottom: "none",
        };

    return (
      <a
        href={contact.href}
        target="_blank"
        rel="noopener noreferrer"
        style={style}
        onClick={(e) => {
          if (
            document.activeElement &&
            e.currentTarget.contains(document.activeElement)
          ) {
            e.preventDefault();
          }
        }}
      >
        {iconNode}
        {label}
      </a>
    );
  };

  const SectionTitle = ({ section }: { section: Section }) => (
    <div
      style={{
        marginTop: theme.sectionGap,
        marginBottom: boxed ? 10 : 18,
        ...(boxed ? { background: INK, color: PAPER, padding: "6px 12px" } : {}),
      }}
    >
      <Editable
        value={section.title}
        editable={editable}
        onChange={(v) => updateSection(section.id, (s) => void (s.title = v))}
        className="outline-none"
        style={{
          fontSize: strong ? 12 : 10.5,
          fontWeight: strong ? 700 : 500,
          letterSpacing: "0.14em",
          textTransform: theme.uppercaseTitles ? "uppercase" : "none",
          color: boxed ? PAPER : INK,
        }}
      />
      {boxed ? null : (
        <div
          style={{
            height: strong ? 3 : 1,
            background: strong ? INK : RULE,
            marginTop: strong ? 6 : 8,
          }}
        />
      )}
    </div>
  );

  const EntryBlock = ({ entry, sectionId }: { entry: Entry; sectionId: string }) => {
    const patch = (fn: (e: Entry) => void) =>
      updateSection(sectionId, (s) => {
        if (s.kind === "entries") {
          const e = s.entries.find((x) => x.id === entry.id);
          if (e) fn(e);
        }
      });

    const titleNode = (
      <Editable
        value={entry.title}
        editable={editable}
        onChange={(v) => patch((e) => void (e.title = v))}
        as="span"
        className="outline-none"
      />
    );
    const orgNode = (
      <Editable
        value={entry.org}
        editable={editable}
        onChange={(v) => patch((e) => void (e.org = v))}
        as="span"
        className="outline-none"
      />
    );
    const metaNode = (
      <Editable
        value={entry.meta}
        editable={editable}
        onChange={(v) => patch((e) => void (e.meta = v))}
        as="span"
        className="outline-none"
      />
    );
    const bulletsNode =
      entry.bullets.length > 0 ? (
        <ul style={{ margin: "6px 0 0 16px", color: BODY, listStyle: "disc", fontSize: theme.baseFontSize }}>
          {entry.bullets.map((b, i) => (
            <li key={i} style={{ marginBottom: 4 }}>
              <Editable
                value={b}
                editable={editable}
                onChange={(v) => patch((e) => void (e.bullets[i] = v))}
                as="span"
                className="outline-none"
              />
            </li>
          ))}
        </ul>
      ) : null;

    if (split) {
      return (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: sidebar ? "30mm 1fr" : "38mm 1fr",
            gap: 16,
            marginBottom: theme.jobGap,
            ...itemBox,
            ...(strong && !boxed ? { borderTop: `1px solid ${RULE}`, paddingTop: 10 } : {}),
          }}
        >
          <div style={{ fontSize: 10.5, color: MUTED, lineHeight: 1.45 }}>
            {entry.org ? (
              <div style={{ color: INK, fontWeight: 500, fontSize: 11.5, marginBottom: 2 }}>{orgNode}</div>
            ) : null}
            {metaNode}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: INK }}>{titleNode}</div>
            {bulletsNode}
            <Hidden text={entry.hidden} />
          </div>
        </div>
      );
    }

    return (
      <div style={{ marginBottom: theme.jobGap, ...itemBox }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "2px 12px",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500, color: INK }}>
            <Editable
              value={entry.title}
              editable={editable}
              onChange={(v) => patch((e) => void (e.title = v))}
              as="span"
              className="outline-none"
            />
            {entry.org ? (
              <>
                <span style={{ color: MUTED, fontWeight: 300 }}> — </span>
                <Editable
                  value={entry.org}
                  editable={editable}
                  onChange={(v) => patch((e) => void (e.org = v))}
                  as="span"
                  className="outline-none"
                  style={{ fontWeight: 300 }}
                />
              </>
            ) : null}
          </div>
          <Editable
            value={entry.meta}
            editable={editable}
            onChange={(v) => patch((e) => void (e.meta = v))}
            as="span"
            className="outline-none"
            style={{ fontSize: 11, color: MUTED, whiteSpace: "nowrap" }}
          />
        </div>
        {entry.bullets.length > 0 && (
          <ul
            style={{
              margin: "8px 0 0 16px",
              color: BODY,
              listStyle: "disc",
              fontSize: theme.baseFontSize,
            }}
          >
            {entry.bullets.map((b, i) => (
              <li key={i} style={{ marginBottom: 4 }}>
                <Editable
                  value={b}
                  editable={editable}
                  onChange={(v) => patch((e) => void (e.bullets[i] = v))}
                  as="span"
                  className="outline-none"
                />
              </li>
            ))}
          </ul>
        )}
        <Hidden text={entry.hidden} />
      </div>
    );
  };

  /* ---------- blocks in document order, split at explicit page breaks ---------- */

  const pages: Block[][] = [[]];
  const push = (b: Block) => pages[pages.length - 1]!.push(b);
  const breakPage = () => pages.push([]);

  for (const section of cv.sections) {
    if (section.kind === "skills" && skillsInSidebar) continue;
    push({ key: `${section.id}-head`, node: <SectionTitle section={section} /> });

    if (section.kind === "summary") {
      push({
        key: section.id,
        node: (
          <p style={{ fontSize: theme.baseFontSize, color: BODY }}>
            <Editable
              value={section.text}
              editable={editable}
              onChange={(v) =>
                updateSection(section.id, (s) => {
                  if (s.kind === "summary") s.text = v;
                })
              }
              as="span"
              className="outline-none"
            />
            <Hidden text={section.hidden} />
          </p>
        ),
      });
    }

    if (section.kind === "entries") {
      for (const entry of section.entries) {
        if (entry.pageBreak) breakPage();
        push({
          key: entry.id,
          node: <EntryBlock entry={entry} sectionId={section.id} />,
        });
      }
    }

    if (section.kind === "testimonials") {
      for (const t of section.items) {
        push({
          key: t.id,
          node: (
            <div
              style={{
                marginBottom: 20,
                padding: "0 0 0 16px",
                borderLeft: `3px solid ${CITRIC}`,
              }}
            >
              <div
                style={{
                  fontStyle: "italic",
                  color: BODY,
                  fontSize: 11.5,
                  lineHeight: 1.55,
                }}
              >
                <Editable
                  value={t.quote}
                  editable={editable}
                  onChange={(v) =>
                    updateSection(section.id, (s) => {
                      if (s.kind === "testimonials") {
                        const it = s.items.find((x) => x.id === t.id);
                        if (it) it.quote = v;
                      }
                    })
                  }
                  as="span"
                  className="outline-none"
                />
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 9.5,
                  fontWeight: 500,
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                  color: INK,
                }}
              >
                <Editable
                  value={t.author}
                  editable={editable}
                  onChange={(v) =>
                    updateSection(section.id, (s) => {
                      if (s.kind === "testimonials") {
                        const it = s.items.find((x) => x.id === t.id);
                        if (it) it.author = v;
                      }
                    })
                  }
                  as="span"
                  className="outline-none"
                />
              </div>
            </div>
          ),
        });
      }
    }

    if (section.kind === "skills") {
      push({
        key: section.id,
        node: (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px 28px",
              fontSize: 12,
            }}
          >
            {section.rows.map((r) => (
              <div
                key={r.id}
                style={{
                  borderLeft: `3px solid ${CITRIC}`,
                  padding: "0 0 0 14px",
                }}
              >
                <div
                  style={{
                    fontWeight: 500,
                    color: INK,
                    letterSpacing: "0.04em",
                    marginBottom: 3,
                  }}
                >
                  <Editable
                    value={r.label}
                    editable={editable}
                    onChange={(v) =>
                      updateSection(section.id, (s) => {
                        if (s.kind === "skills") {
                          const row = s.rows.find((x) => x.id === r.id);
                          if (row) row.label = v;
                        }
                      })
                    }
                    as="span"
                    className="outline-none"
                  />
                </div>
                <div style={{ color: BODY, lineHeight: 1.5 }}>
                  <Editable
                    value={r.list}
                    editable={editable}
                    onChange={(v) =>
                      updateSection(section.id, (s) => {
                        if (s.kind === "skills") {
                          const row = s.rows.find((x) => x.id === r.id);
                          if (row) row.list = v;
                        }
                      })
                    }
                    as="span"
                    className="outline-none"
                  />
                </div>
              </div>
            ))}
            <Hidden text={section.hidden} />
          </div>
        ),
      });
    }
  }

  const sidebarSkillsNode = (
    <div>
      {cv.sections.map((section) =>
        section.kind === "skills" ? (
          <div key={section.id} style={{ marginTop: 6 }}>
            <Editable
              value={section.title}
              editable={editable}
              onChange={(v) => updateSection(section.id, (s) => void (s.title = v))}
              className="outline-none"
              style={{
                fontSize: 10.5,
                fontWeight: strong ? 700 : 500,
                letterSpacing: "0.14em",
                textTransform: theme.uppercaseTitles ? "uppercase" : "none",
                color: INK,
              }}
            />
            <div style={{ height: strong ? 2 : 1, background: strong ? INK : RULE, margin: "6px 0 12px" }} />
            {section.rows.map((r) => (
              <div key={r.id} style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 500, color: INK, fontSize: 11.5, marginBottom: 6 }}>
                  <Editable
                    value={r.label}
                    editable={editable}
                    onChange={(v) =>
                      updateSection(section.id, (s) => {
                        if (s.kind === "skills") {
                          const row = s.rows.find((x) => x.id === r.id);
                          if (row) row.label = v;
                        }
                      })
                    }
                    as="span"
                    className="outline-none"
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {r.list
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((tag, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: 9.5,
                          color: BODY,
                          background: PAPER,
                          padding: "2px 7px",
                          borderRadius: boxed ? 0 : 999,
                          lineHeight: 1.4,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              </div>
            ))}
            <Hidden text={section.hidden} />
          </div>
        ) : null,
      )}
    </div>
  );

  const nameBlock = (
    <div style={{ textAlign: centered ? "center" : "left", minWidth: 0 }}>
      <Editable
        value={cv.name}
        editable={editable}
        onChange={(v) => set((d) => void (d.name = v))}
        className="outline-none"
        style={{
          fontSize: sidebar ? Math.min(theme.nameSize, 30) : theme.nameSize,
          fontWeight: 300,
          letterSpacing: "-0.01em",
          lineHeight: 1.05,
        }}
      />
      <Editable
        value={cv.title}
        editable={editable}
        onChange={(v) => set((d) => void (d.title = v))}
        className="outline-none"
        style={{
          fontSize: theme.titleSize,
          fontWeight: 300,
          letterSpacing: "0.02em",
          color: MUTED,
          marginTop: 4,
        }}
      />
      <div
        style={{
          marginTop: 14,
          height: 2,
          width: 46,
          background: ACCENT,
          marginInline: centered ? "auto" : undefined,
        }}
      />
      <div
        style={{
          marginTop: 14,
          display: "flex",
          flexWrap: "wrap",
          flexDirection: sidebar ? "column" : "row",
          alignItems: sidebar ? "flex-start" : "center",
          justifyContent: centered ? "center" : "flex-start",
          gap: sidebar ? 8 : "8px 14px",
        }}
      >
        {cv.contact.map((c, i) => (
          <ContactItem key={c.id} contact={c} index={i} />
        ))}
      </div>
    </div>
  );

  const photoNode =
    theme.photoSize > 0 && cv.photoUrl ? (
      <img
        src={/jeremie_(photo|cutout)/.test(cv.photoUrl) ? photo.url : cv.photoUrl}
        alt={cv.name}
        crossOrigin="anonymous"
        style={{
          width: theme.photoSize,
          height: theme.photoSize,
          borderRadius: `${theme.photoRadius}%`,
          objectFit: "cover",
          flexShrink: 0,
        }}
      />
    ) : null;

  const header = sidebar ? null : (
    <div
      style={{
        background: BEIGE,
        color: INK,
        padding: `${theme.pageMargin * 0.9}mm ${theme.pageMargin}mm 12mm`,
        display: "flex",
        flexDirection: centered ? "column" : layout === "photoLeft" ? "row-reverse" : "row",
        justifyContent: layout === "photoLeft" ? "flex-end" : "space-between",
        alignItems: centered ? "center" : "flex-end",
        gap: centered ? 16 : 28,
        marginBottom: 6,
      }}
    >
      {centered ? photoNode : null}
      {nameBlock}
      {centered ? null : photoNode}
    </div>
  );

  return (
    <div className="print-pages" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {pages.map((page, pageIndex) => (
        <div
          key={pageIndex}
          ref={(el) => {
            pageRefs.current[pageIndex] = el;
          }}
          data-cv-page={pageIndex}
          style={{
            width: "210mm",
            height: "297mm",
            minHeight: "297mm",
            maxHeight: "297mm",
            boxSizing: "border-box",
            flexShrink: 0,
            background: PAPER,
            color: BODY,
            fontFamily: theme.fontFamily,
            fontSize: 13,
            lineHeight: 1.5,
            boxShadow: "0 18px 50px -24px rgba(18,47,38,0.35)",
            overflow: "hidden",
            display: sidebar ? "flex" : "block",
          }}
        >
          {sidebar ? (
            <div
              style={{
                width: "68mm",
                flexShrink: 0,
                background: BEIGE,
                color: INK,
                padding: pageIndex === 0 ? `${theme.pageMargin * 0.9}mm 9mm` : 0,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {pageIndex === 0 ? (
                <>
                  {photoNode}
                  {nameBlock}
                  {skillsInSidebar ? sidebarSkillsNode : null}
                </>
              ) : null}
            </div>
          ) : pageIndex === 0 ? (
            header
          ) : null}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              padding: sidebar
                ? `12mm ${theme.pageMargin * 0.6}mm ${theme.pageMargin * 0.9}mm`
                : pageIndex === 0
                  ? `6mm ${theme.pageMargin}mm ${theme.pageMargin * 0.9}mm`
                  : `${theme.pageMargin * 1.3}mm ${theme.pageMargin}mm ${theme.pageMargin * 0.9}mm`,
            }}
          >
            {page.map((b) => (
              <div key={b.key}>{b.node}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
