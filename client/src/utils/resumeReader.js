/**
 * Small resume reader that runs entirely in the browser (no server, no API key).
 *
 *  - PDF with a text layer  → text is read directly with pdf.js (fast, exact)
 *  - Scanned PDF / photo    → pages are rendered to images and read with Tesseract OCR
 *
 * Libraries are loaded on demand, so they don't slow down the rest of the app.
 */

const MAX_PAGES = 3;

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs;
}

async function ocrImages(images, onProgress) {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
    logger: (m) => m.status === 'recognizing text' && onProgress?.(`Reading text… ${Math.round(m.progress * 100)}%`),
  });
  try {
    let text = '';
    for (const img of images) {
      const { data } = await worker.recognize(img);
      text += `${data.text}\n`;
    }
    return text;
  } finally {
    await worker.terminate();
  }
}

async function readPdf(file, onProgress) {
  onProgress?.('Opening PDF…');
  const pdfjs = await loadPdfJs();
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = Math.min(pdf.numPages, MAX_PAGES);

  // 1) Try the embedded text layer first.
  let text = '';
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => it.str).join(' ') + '\n';
  }
  if (text.replace(/\s/g, '').length > 80) return { text, method: 'pdf-text' };

  // 2) Scanned PDF → render each page to a canvas and OCR it.
  onProgress?.('Scanned PDF detected — running OCR…');
  const images = [];
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    images.push(canvas);
  }
  return { text: await ocrImages(images, onProgress), method: 'ocr' };
}

/** @returns {Promise<{text: string, method: 'pdf-text' | 'ocr'}>} */
export async function readResume(file, onProgress) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return readPdf(file, onProgress);
  if (file.type.startsWith('image/')) return { text: await ocrImages([file], onProgress), method: 'ocr' };
  throw new Error('Please choose a PDF or an image (PNG / JPG) of your resume.');
}

/* ------------------------------------------------------------ skill detection */

/** Canonical skill → [category, ...aliases]. Extend freely. */
const SKILL_DICTIONARY = {
  'HTML': ['Frontend', 'html5'],
  'CSS': ['Frontend', 'css3'],
  'JavaScript': ['Frontend', 'js', 'es6', 'ecmascript'],
  'TypeScript': ['Frontend', 'ts'],
  'React.js': ['Frontend', 'react', 'reactjs', 'react js'],
  'Angular': ['Frontend', 'angularjs'],
  'Vue.js': ['Frontend', 'vue', 'vuejs'],
  'Tailwind CSS': ['Frontend', 'tailwind'],
  'Bootstrap': ['Frontend'],
  'Node.js': ['Backend', 'node', 'nodejs', 'node js'],
  'Express': ['Backend', 'express.js', 'expressjs'],
  'Python': ['Backend'],
  'Java': ['Backend'],
  'C++': ['Backend', 'cpp'],
  'C': ['Backend', 'c programming'],
  'Django': ['Backend'],
  'Flask': ['Backend'],
  'Spring Boot': ['Backend', 'spring'],
  'PHP': ['Backend'],
  'REST API': ['Backend', 'rest', 'restful', 'rest apis'],
  'MongoDB': ['Database', 'mongo'],
  'SQL': ['Database', 'mysql', 'postgresql', 'postgres', 'sql server'],
  'Firebase': ['Database'],
  'Git': ['DevOps', 'github', 'gitlab'],
  'Docker': ['DevOps', 'containers'],
  'Kubernetes': ['DevOps', 'k8s'],
  'Linux': ['DevOps', 'ubuntu', 'shell scripting', 'bash'],
  'CI/CD': ['DevOps', 'github actions', 'jenkins'],
  'AWS': ['DevOps', 'amazon web services'],
  'Azure': ['DevOps'],
  'Machine Learning': ['Data Science', 'ml'],
  'Data Analysis': ['Data Science', 'data analytics', 'pandas', 'numpy'],
  'Power BI': ['Data Science', 'powerbi'],
  'Tableau': ['Data Science'],
  'MS Excel': ['General', 'excel', 'microsoft excel', 'spreadsheets'],
  'MS Word': ['General', 'microsoft word'],
  'Typing': ['General', 'data entry'],
  'Tally': ['General', 'tally erp'],
  'AutoCAD': ['General', 'cad'],
  'Electronics Repair': ['General', 'electronics', 'soldering'],
  'Solar Installation': ['General', 'solar pv', 'solar panel'],
  'Communication': ['Soft Skills', 'communication skills', 'public speaking', 'presentation'],
  'Teamwork': ['Soft Skills', 'team player', 'collaboration'],
  'Leadership': ['Soft Skills', 'team lead'],
  'Problem Solving': ['Soft Skills', 'problem-solving', 'analytical'],
  'Time Management': ['Soft Skills'],
  'English': ['Soft Skills', 'spoken english'],
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Finds known skills in resume text. Matches whole words only, so "C" doesn't
 * fire inside "Science". `extraSkills` lets the page add skills from live
 * vacancies / trainings so the scanner learns the portal's own vocabulary.
 */
export function detectSkills(text, extraSkills = []) {
  const haystack = ` ${text.toLowerCase().replace(/[\s\n•|,;:()]+/g, ' ')} `;
  const dict = { ...SKILL_DICTIONARY };
  extraSkills.forEach((s) => { if (!dict[s]) dict[s] = ['General']; });

  const found = [];
  for (const [name, [category, ...aliases]] of Object.entries(dict)) {
    const terms = [name, ...aliases].map((t) => t.toLowerCase());
    const hit = terms.some((t) => {
      // single-letter / symbol skills (C, C++) need stricter boundaries
      const re = new RegExp(`(^|[\\s/])${escape(t)}(?=$|[\\s/.])`, 'i');
      return re.test(haystack);
    });
    if (hit) found.push({ name, category });
  }
  return found;
}
