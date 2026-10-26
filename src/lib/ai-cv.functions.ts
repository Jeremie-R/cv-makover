import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.7-flash";

const SCHEMA_DOC = `The CV object has this exact shape:
{
  "name": string,
  "title": string,
  "contact": [{ "id": string, "label": string, "href": string, "icon": "globe"|"linkedin"|"mail"|"phone"|null, "variant": "text"|"link"|"pill" }],
  "photoUrl": string,
  "theme": {
    "layout": "classic" | "photoLeft" | "centered" | "sidebar",
    "entryStyle": "stacked" | "split", "sectionStyle": "line" | "strong" | "boxed", "sidebarSkills": boolean,
    "paper": hex, "headerBg": hex, "ink": hex, "body": hex, "muted": hex, "rule": hex,
    "accent": hex, "highlight": hex,
    "fontFamily": css font stack string, "baseFontSize": number (9-15), "nameSize": number (20-52),
    "titleSize": number (10-24), "sectionGap": number (10-56), "photoSize": number (0-220, 0 hides photo),
    "photoRadius": number (0-50, 50 = circle), "uppercaseTitles": boolean
  },
  "sections": [
    { "id": string, "kind": "summary", "title": string, "text": string, "hidden": string }
    | { "id": string, "kind": "entries", "title": string, "entries": [{ "id": string, "title": string, "org": string, "meta": string, "bullets": string[], "hidden": string, "pageBreak"?: boolean }] }
    | { "id": string, "kind": "testimonials", "title": string, "items": [{ "id": string, "quote": string, "author": string }] }
    | { "id": string, "kind": "skills", "title": string, "rows": [{ "id": string, "label": string, "list": string }], "hidden": string }
  ]
}
Rules: "kind" values are fixed — never invent new ones. "hidden" holds invisible ATS keyword text; keep it unless asked otherwise.
Only fonts safe on the web are allowed in fontFamily (system stacks, Jost, Georgia, "Times New Roman", Helvetica, Arial, Courier New).
Set "pageBreak": true on the entry that should start a new page. Keep the CV to two pages when possible.
Return ONLY the JSON object, no markdown fence, no commentary.`;

function apiKey() {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI is not configured for this project.");
  return key;
}

async function callGateway(body: unknown): Promise<string> {
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("The AI is busy right now — try again in a moment.");
    if (res.status === 402)
      throw new Error("AI credits are exhausted for this workspace. Add credits to continue.");
    if (res.status === 403) throw new Error("AI access is blocked for this workspace.");
    throw new Error(`AI request failed (${res.status}). ${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error("The AI returned an empty response.");
  return content;
}

function parseJson(raw: string): unknown {
  const cleaned = raw.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The AI did not return a valid CV.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

/** Apply a natural-language design or content instruction to the CV. */
export const aiEditCv = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        prompt: z.string().min(3).max(4000),
        cv: z.unknown(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const content = await callGateway({
      model: MODEL,
      reasoning_effort: "low",
      messages: [
        {
          role: "system",
          content: `You are a senior CV designer and editor. You receive a CV as JSON and an instruction, and you return the FULL updated CV as JSON.
${SCHEMA_DOC}
Design instructions must be expressed through the "theme" values and structural choices (section order, page breaks, contact variants), never by inventing new fields.
Preserve every id you are given unless you truly add or delete an item. If the instruction only concerns design, do not change any wording. If it only concerns content, keep the theme identical.
Keep colour contrast readable in print: dark text on light paper.`,
        },
        {
          role: "user",
          content: `Instruction:\n${data.prompt}\n\nCurrent CV JSON:\n${JSON.stringify(data.cv)}`,
        },
      ],
    });
    return { cv: JSON.stringify(parseJson(content)) };
  });

/** Read an uploaded CV (PDF, image, or text) and turn it into CV JSON. */
export const aiImportCv = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        filename: z.string().max(300),
        mimeType: z.string().max(200),
        /** base64 data URL for pdf/image, or plain text for text files */
        dataUrl: z.string().min(10).max(20_000_000),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const isPdf = data.mimeType === "application/pdf";
    const isImage = data.mimeType.startsWith("image/");
    const block = isPdf
      ? {
          type: "file",
          file: { filename: data.filename || "cv.pdf", file_data: data.dataUrl },
        }
      : isImage
        ? { type: "image_url", image_url: { url: data.dataUrl } }
        : { type: "text", text: data.dataUrl.slice(0, 200_000) };

    const content = await callGateway({
      model: MODEL,
      reasoning_effort: "low",
      messages: [
        {
          role: "system",
          content: `You extract a CV from an uploaded document and return it as JSON only.
${SCHEMA_DOC}
Map the document faithfully: never invent employers, dates, or achievements. Use "entries" sections for experience and education, "skills" for skill groups, "testimonials" only if the document contains quotes, and a "summary" section for the profile paragraph.
Put the person's email/phone/website/LinkedIn in "contact" with correct href values (mailto:, tel:, https:) — email and phone use variant "link", website and LinkedIn use "pill", other lines use "text".
Leave "photoUrl" as an empty string. Set every "hidden" field to an empty string. Choose a clean, professional theme that fits the document.`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract this CV into the JSON structure described. Return JSON only.",
            },
            block,
          ],
        },
      ],
    });
    return { cv: JSON.stringify(parseJson(content)) };
  });
