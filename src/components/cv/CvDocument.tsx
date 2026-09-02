import { Editable } from "./Editable";
import type { CvData, Entry, Section } from "@/lib/cv-data";

const PAPER = "#F1F0EC";
const INK = "#122F26";
const BODY = "#3A4642";
const MUTED = "#7C8783";
const RULE = "#DCD9D1";
const SAGE = "#8FB0A0";

type Props = {
  cv: CvData;
  editable: boolean;
  onChange: (next: CvData) => void;
  pageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
};

type Block =
  | { key: string; node: React.ReactNode }
  | { key: "__break"; node: null };

export function CvDocument({ cv, editable, onChange, pageRefs }: Props) {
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

  /* ---------- shared bits ---------- */

  const SectionHead = ({ title, id }: { title: string; id: string }) => (
    <div style={{ marginBottom: 10 }}>
      <Editable
        value={title}
        editable={editable}
        onChange={(v) => updateSection(id, (s) => void (s.title = v))}
        className="outline-none"
        style-data="head"
        {...({} as object)}
      />
      <div style={{ height: 1, background: RULE, marginTop: 5 }} />
    </div>
  );

  const Hidden = ({ text }: { text: string }) =>
    text ? <span className="cv-hidden-layer">{text}</span> : null;

  const EntryBlock = ({
    entry,
    sectionId,
  }: {
    entry: Entry;
    sectionId: string;
  }) => (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 500, color: INK }}>
          <Editable
            value={entry.title}
            editable={editable}
            onChange={(v) =>
              updateSection(sectionId, (s) => {
                if (s.kind === "entries") {
                  const e = s.entries.find((x) => x.id === entry.id);
                  if (e) e.title = v;
                }
              })
            }
            as="span"
            className="outline-none"
          />
          {entry.org ? (
            <>
              <span style={{ color: MUTED }}> — </span>
              <Editable
                value={entry.org}
                editable={editable}
                onChange={(v) =>
                  updateSection(sectionId, (s) => {
                    if (s.kind === "entries") {
                      const e = s.entries.find((x) => x.id === entry.id);
                      if (e) e.org = v;
                    }
                  })
                }
                as="span"
                className="outline-none"
              />
            </>
          ) : null}
        </div>
        <Editable
          value={entry.meta}
          editable={editable}
          onChange={(v) =>
            updateSection(sectionId, (s) => {
              if (s.kind === "entries") {
                const e = s.entries.find((x) => x.id === entry.id);
                if (e) e.meta = v;
              }
            })
          }
          as="span"
          className="outline-none"
        />
      </div>
      {entry.bullets.length > 0 && (
        <ul style={{ margin: "4px 0 0 16px", color: BODY, listStyle: "disc" }}>
          {entry.bullets.map((b, i) => (
            <li key={i} style={{ marginBottom: 2 }}>
              <Editable
                value={b}
                editable={editable}
                onChange={(v) =>
                  updateSection(sectionId, (s) => {
                    if (s.kind === "entries") {
                      const e = s.entries.find((x) => x.id === entry.id);
                      if (e) e.bullets[i] = v;
                    }
                  })
                }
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

  /* ---------- blocks in document order ---------- */

  const blocks: Block[] = [];

  for (const section of cv.sections) {
    if (section.kind === "entries") {
      blocks.push({
        key: `${section.id}-head`,
        node: <SectionTitle title={section.title} />,
      });
      for (const entry of section.entries) {
        if (entry.pageBreak) blocks.push({ key: "__break", node: null });
        blocks.push({
          key: entry.id,
          node: <EntryBlock entry={entry} sectionId={section.id} />,
        });
      }
    } else if (section.kind === "summary") {
      blocks.push({
        key: `${section.id}-head`,
        node: <SectionTitle title={section.title} />,
      });
      blocks.push({
        key: section.id,
        node: (
          <p style={{ fontSize: 12.5, color: BODY, marginBottom: 4 }}>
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
    } else if (section.kind === "testimonials") {
      blocks.push({
        key: `${section.id}-head`,
        node: <SectionTitle title={section.title} />,
      });
      for (const t of section.items) {
        blocks.push({
          key: t.id,
          node: (
            <div
              style={{
                marginBottom: 10,
                padding: "8px 12px",
                borderRadius: 14,
                background: "rgba(143,176,160,0.10)",
                borderLeft: `2px solid ${SAGE}`,
              }}
            >
              <div style={{ fontStyle: "italic", color: BODY, fontSize: 12 }}>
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
                  marginTop: 4,
                  fontSize: 10.5,
                  fontWeight: 500,
                  letterSpacing: "0.06em",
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
    } else if (section.kind === "skills") {
      blocks.push({
        key: `${section.id}-head`,
        node: <SectionTitle title={section.title} />,
      });
      blocks.push({
        key: section.id,
        node: (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {section.rows.map((r) => (
              <div
                key={r.id}
                style={{
                  display: "flex",
                  fontSize: 12,
                  gap: 10,
                  padding: "6px 12px",
                  borderRadius: 999,
                  background: "rgba(18,47,38,0.04)",
                }}
              >
                <div
                  style={{ width: 118, fontWeight: 500, color: INK, flexShrink: 0 }}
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
                <div style={{ flex: 1, color: BODY }}>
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

  /* ---------- split into A4 pages at explicit breaks ---------- */

  const pages: Block[][] = [[]];
  for (const b of blocks) {
    if (b.key === "__break") pages.push([]);
    else pages[pages.length - 1]!.push(b);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {pages.map((page, pageIndex) => (
        <div
          key={pageIndex}
          ref={(el) => {
            pageRefs.current[pageIndex] = el;
          }}
          data-cv-page={pageIndex}
          style={{
            width: "210mm",
            minHeight: "297mm",
            background: PAPER,
            color: BODY,
            fontFamily: '"Jost", "Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 13,
            lineHeight: 1.5,
            boxShadow: "0 18px 50px -24px rgba(18,47,38,0.35)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {pageIndex === 0 ? <Header /> : null}
          <div
            style={{
              padding: pageIndex === 0 ? "0 20mm 18mm" : "22mm 20mm 18mm",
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

  /* ---------- header ---------- */

  function Header() {
    return (
      <div
        style={{
          background: INK,
          color: PAPER,
          padding: "22mm 20mm 14mm",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 20,
          marginBottom: 22,
        }}
      >
        <div>
          <Editable
            value={cv.name}
            editable={editable}
            onChange={(v) => set((d) => void (d.name = v))}
            className="outline-none"
            as="div"
          />
          <div
            style={{
              fontSize: 30,
              fontWeight: 200,
              letterSpacing: "-0.01em",
              lineHeight: 1.05,
              marginTop: -2,
            }}
          >
            <Editable
              value={cv.title}
              editable={editable}
              onChange={(v) => set((d) => void (d.title = v))}
              as="span"
              className="outline-none"
            />
          </div>
          <div
            style={{
              marginTop: 14,
              height: 2,
              width: 46,
              background: "#DFF56B",
            }}
          />
          <div style={{ marginTop: 12, fontSize: 11.5, lineHeight: 1.7, opacity: 0.85 }}>
            {cv.contact.map((line, i) => (
              <Editable
                key={i}
                value={line}
                editable={editable}
                onChange={(v) => set((d) => void (d.contact[i] = v))}
                className="outline-none"
              />
            ))}
          </div>
        </div>
        <img
          src={cv.photoUrl}
          alt={cv.name}
          crossOrigin="anonymous"
          style={{
            width: 112,
            height: 112,
            borderRadius: "50%",
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
      </div>
    );

  }

  function SectionTitle({ title }: { title: string }) {
    return (
      <div style={{ marginTop: 14, marginBottom: 10 }}>
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: INK,
          }}
        >
          {title}
        </div>
        <div style={{ height: 1, background: RULE, marginTop: 6 }} />
      </div>
    );
  }
}
