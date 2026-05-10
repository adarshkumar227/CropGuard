import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import { chromium } from "playwright-core";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const markdownPath = path.join(projectRoot, "FINAL_PROJECT_REPORT.md");
const htmlPath = path.join(projectRoot, "FINAL_PROJECT_REPORT.html");
const pdfPath = path.join(projectRoot, "FINAL_PROJECT_REPORT.pdf");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[`*_()[\].:,/]/g, "")
    .replace(/&/g, "and")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractField(markdown, label) {
  const pattern = new RegExp(`\\*\\*${label}:\\*\\*\\s*(.+)`, "i");
  return markdown.match(pattern)?.[1]?.trim() ?? "";
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildCoverPage(frontMatter) {
  const basisItems = [...frontMatter.matchAll(/^- (.+)$/gm)].map((match) => match[1]);
  const title = extractField(frontMatter, "Project Title");
  const studentName = extractField(frontMatter, "Student Name");
  const registerNo = extractField(frontMatter, "Register No\\.");
  const course = extractField(frontMatter, "Course / Department");
  const institution = extractField(frontMatter, "Institution");
  const submittedTo = extractField(frontMatter, "Submitted To");
  const submissionDate = extractField(frontMatter, "Submission Date");

  return `
    <section class="cover-page">
      <div class="cover-band"></div>
      <p class="cover-kicker">Final Year Project Report</p>
      <h1 class="cover-title">${escapeHtml(title)}</h1>
      <p class="cover-subtitle">
        Deep-learning notebook, saved model, and deployed MERN application report
      </p>

      <div class="cover-grid">
        <div class="info-card">
          <h3>Student Details</h3>
          <p><strong>Name:</strong> ${escapeHtml(studentName)}</p>
          <p><strong>Register No.:</strong> ${escapeHtml(registerNo)}</p>
          <p><strong>Course / Department:</strong> ${escapeHtml(course)}</p>
        </div>
        <div class="info-card">
          <h3>Submission Details</h3>
          <p><strong>Institution:</strong> ${escapeHtml(institution)}</p>
          <p><strong>Submitted To:</strong> ${escapeHtml(submittedTo)}</p>
          <p><strong>Date:</strong> ${escapeHtml(submissionDate)}</p>
        </div>
      </div>

      <div class="basis-card">
        <h3>Project Basis Used for This Report</h3>
        <ul>
          ${basisItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
    </section>
  `;
}

function addHeadingAnchors(markdown, tocItems) {
  return markdown
    .split("\n")
    .map((line) => {
      const match = line.match(/^(##|###)\s+(.+)$/);
      if (!match) {
        return line;
      }

      const depth = match[1] === "##" ? 2 : 3;
      const rawText = match[2].trim();
      const slug = slugify(rawText);
      tocItems.push({ depth, text: rawText, slug });
      return `<h${depth} id="${slug}">${rawText}</h${depth}>`;
    })
    .join("\n");
}

function buildToc(tocItems) {
  return `
    <section class="toc-page">
      <h2>Table of Contents</h2>
      <div class="toc-list">
        ${tocItems
          .map(
            (item) => `
              <a class="toc-item toc-level-${item.depth}" href="#${item.slug}">
                <span>${escapeHtml(item.text)}</span>
              </a>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function buildHtmlDocument(coverHtml, tocHtml, contentHtml) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Final Project Report</title>
    <style>
      :root {
        --ink: #0f172a;
        --muted: #475569;
        --line: #dbe4ee;
        --soft: #f8fafc;
        --accent: #166534;
        --accent-soft: #e8f5ea;
        --blue-soft: #eef5ff;
      }

      * {
        box-sizing: border-box;
      }

      @page {
        size: A4;
        margin: 22mm 16mm 20mm 16mm;
      }

      html {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }

      body {
        margin: 0;
        color: var(--ink);
        font-family: "Segoe UI", Arial, sans-serif;
        font-size: 11pt;
        line-height: 1.6;
        background: #ffffff;
      }

      main {
        width: 100%;
      }

      .cover-page,
      .toc-page {
        page-break-after: always;
      }

      .cover-page {
        min-height: 250mm;
        display: flex;
        flex-direction: column;
        gap: 18px;
        justify-content: center;
        padding: 16mm 8mm;
      }

      .cover-band {
        width: 140px;
        height: 10px;
        background: linear-gradient(90deg, #166534, #22c55e);
        border-radius: 999px;
      }

      .cover-kicker {
        margin: 0;
        color: #166534;
        font-size: 13pt;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .cover-title {
        margin: 0;
        font-size: 28pt;
        line-height: 1.2;
      }

      .cover-subtitle {
        margin: 0;
        max-width: 90%;
        color: var(--muted);
        font-size: 13pt;
      }

      .cover-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
      }

      .info-card,
      .basis-card {
        border: 1px solid var(--line);
        border-radius: 16px;
        padding: 16px 18px;
        background: var(--soft);
      }

      .basis-card {
        background: linear-gradient(180deg, #ffffff, var(--blue-soft));
      }

      .info-card h3,
      .basis-card h3 {
        margin: 0 0 10px;
        font-size: 12pt;
      }

      .info-card p {
        margin: 6px 0;
      }

      .basis-card ul {
        margin: 8px 0 0 18px;
        padding: 0;
      }

      .toc-page h2 {
        margin-top: 0;
        border: 0;
        padding-top: 0;
      }

      .toc-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .toc-item {
        display: flex;
        gap: 10px;
        color: var(--ink);
        text-decoration: none;
        padding: 7px 10px;
        border-bottom: 1px dashed var(--line);
      }

      .toc-level-3 {
        padding-left: 26px;
        color: var(--muted);
      }

      h1,
      h2,
      h3,
      h4 {
        color: var(--ink);
        line-height: 1.25;
      }

      h1 {
        margin: 0 0 10px;
        font-size: 24pt;
      }

      h2 {
        margin-top: 24px;
        padding-top: 6px;
        font-size: 18pt;
        border-top: 2px solid #cfe4d4;
        page-break-before: always;
      }

      h2:first-of-type {
        page-break-before: auto;
      }

      h3 {
        margin-top: 18px;
        margin-bottom: 8px;
        font-size: 13.5pt;
        color: #14532d;
      }

      h4 {
        margin-top: 14px;
        margin-bottom: 6px;
        font-size: 12pt;
      }

      p,
      li,
      blockquote {
        orphans: 3;
        widows: 3;
      }

      p {
        margin: 10px 0;
      }

      ul,
      ol {
        margin: 10px 0 10px 20px;
        padding: 0;
      }

      li + li {
        margin-top: 4px;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin: 14px 0 18px;
        font-size: 10pt;
      }

      thead {
        background: var(--accent-soft);
      }

      th,
      td {
        border: 1px solid var(--line);
        padding: 8px 10px;
        text-align: left;
        vertical-align: top;
      }

      blockquote {
        margin: 14px 0;
        padding: 10px 14px;
        background: #f6fbf7;
        border-left: 4px solid #22c55e;
      }

      img {
        display: block;
        max-width: 100%;
        margin: 14px auto 6px;
        border: 1px solid var(--line);
        border-radius: 12px;
        page-break-inside: avoid;
      }

      .figure-caption {
        margin-top: 0;
        margin-bottom: 18px;
        color: var(--muted);
        font-size: 9.8pt;
        text-align: center;
      }

      hr {
        border: 0;
        border-top: 1px solid var(--line);
        margin: 22px 0;
      }

      code {
        padding: 1px 4px;
        border-radius: 5px;
        background: #f1f5f9;
        font-size: 0.95em;
      }

      .report-body {
        counter-reset: figure;
      }

      .report-body > h2:first-child {
        margin-top: 0;
      }
    </style>
  </head>
  <body>
    <main>
      ${coverHtml}
      ${tocHtml}
      <section class="report-body">
        ${contentHtml}
      </section>
    </main>
  </body>
</html>`;
}

async function main() {
  const markdown = await fs.readFile(markdownPath, "utf8");
  const bodyStart = markdown.indexOf("## 1. Abstract");
  const frontMatter = bodyStart === -1 ? markdown : markdown.slice(0, bodyStart);
  const bodyMarkdown = bodyStart === -1 ? markdown : markdown.slice(bodyStart);

  const tocItems = [];
  const bodyWithAnchors = addHeadingAnchors(bodyMarkdown, tocItems);

  marked.setOptions({
    gfm: true,
    breaks: false,
    headerIds: false,
    mangle: false,
  });

  let contentHtml = marked.parse(bodyWithAnchors);
  contentHtml = contentHtml.replace(
    /<p><em>(Figure[\s\S]*?)<\/em><\/p>/g,
    '<p class="figure-caption">$1</p>',
  );

  const coverHtml = buildCoverPage(frontMatter);
  const tocHtml = buildToc(tocItems);
  const finalHtml = buildHtmlDocument(coverHtml, tocHtml, contentHtml);

  await fs.writeFile(htmlPath, finalHtml, "utf8");

  const browser = await chromium.launch({
    headless: true,
    executablePath: edgePath,
    args: ["--disable-gpu"],
  });

  const page = await browser.newPage();
  await page.goto(`file:///${htmlPath.replace(/\\/g, "/")}`, {
    waitUntil: "load",
  });
  await page.evaluate(async () => {
    const images = [...document.images];
    await Promise.all(
      images.map(
        (image) =>
          new Promise((resolve) => {
            if (image.complete) {
              resolve();
              return;
            }
            image.addEventListener("load", () => resolve(), { once: true });
            image.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    );
  });

  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: {
      top: "18mm",
      right: "14mm",
      bottom: "18mm",
      left: "14mm",
    },
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="width:100%; font-size:8px; color:#475569; padding:0 12mm; text-align:right;">Crop Guard Final Project Report</div>',
    footerTemplate:
      '<div style="width:100%; font-size:8px; color:#475569; padding:0 12mm; text-align:center;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });

  await browser.close();

  console.log(`HTML report written to: ${htmlPath}`);
  console.log(`PDF report written to: ${pdfPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
