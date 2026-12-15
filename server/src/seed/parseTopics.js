/**
 * Parses the "Youth Employability & Life-Readiness" checklist (.txt) into
 * src/seed/data/learningTopics.json  →  [{ order, category, note, topics: [..] }]
 * Usage: node src/seed/parseTopics.js "<path to .txt>"
 */
const fs = require('fs');
const path = require('path');

const src = process.argv[2];
if (!src) { console.error('Usage: node src/seed/parseTopics.js <file.txt>'); process.exit(1); }
let text = fs.readFileSync(src, 'utf8').replace(/\r/g, '');
text = text.split(/={5,}\s*A PRACTICAL/)[0];           // drop the priority/90-day sections
text = text.replace(/={5,}/g, '\n').replace(/\s+/g, ' '); // flatten wrapped lines

// Section headings look like: "4. TECHNICAL CAREER FOUNDATIONS"
const headRe = /(?:^|\s)(\d{1,2})\.\s+([A-Z][A-Z ,&\-]{3,}?)(?=\s+(?:-\s|[A-Z][a-z]))/g;
const heads = [...text.matchAll(headRe)].filter((m, i, arr) => Number(m[1]) === (i === 0 ? 1 : Number(arr[i - 1][1]) + 1));

const titleCase = (s) => s.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase()).replace(/\b(And|Of|The|For|Ai|It)\b/g, (w) => ({ And: 'and', Of: 'of', The: 'the', For: 'for', Ai: 'AI', It: 'IT' }[w]));

const sections = heads.map((h, i) => {
  const start = h.index + h[0].length;
  const end = i + 1 < heads.length ? heads[i + 1].index : text.length;
  const body = text.slice(start, end);
  const firstDash = body.search(/(^|\s)-\s/);
  const note = firstDash > 0 ? body.slice(0, firstDash).trim() : '';
  const topics = body.slice(Math.max(0, firstDash)).split(/(?:^|\s)-\s+/).map((t) =>
    t.replace(/\s*Note:.*$/, '').replace(/\s+For each industry.*$/, '').trim()).filter((t) => t.length > 2);
  return { order: Number(h[1]), category: titleCase(h[2].trim()), note, topics };
});

const out = path.join(__dirname, 'data', 'learningTopics.json');
fs.writeFileSync(out, JSON.stringify(sections, null, 2));
console.log(`${sections.length} categories, ${sections.reduce((a, s) => a + s.topics.length, 0)} topics → ${out}`);
sections.forEach((s) => console.log(`  ${s.order}. ${s.category} (${s.topics.length})`));
