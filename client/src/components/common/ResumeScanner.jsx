import React, { useState } from 'react';
import { ScanText, Loader2, Check, Plus } from 'lucide-react';
import { readResume, detectSkills } from '../../utils/resumeReader';
import { jobService } from '../../services/jobService';
import { trainingService } from '../../services/trainingService';
import { Button } from '../ui/Button';

/**
 * Reads a resume (PDF or photo) with OCR, detects skills and lets the seeker
 * add them to their profile with one click.
 */
export const ResumeScanner = ({ profile, onAddSkills }) => {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { text, method, skills }
  const [picked, setPicked] = useState({});
  const [error, setError] = useState('');

  const have = new Set(profile.skills.map((s) => s.name.toLowerCase()));

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const { text, method } = await readResume(file, setStatus);
      const portalSkills = [
        ...jobService.getJobs().flatMap((j) => j.requiredSkills.map((s) => s.name)),
        ...trainingService.getTrainings().flatMap((t) => t.skillTags),
      ];
      const skills = detectSkills(text, [...new Set(portalSkills)]);
      setResult({ text, method, skills });
      setPicked(Object.fromEntries(skills.filter((s) => !have.has(s.name.toLowerCase())).map((s) => [s.name, true])));
      if (!text.trim()) setError('No readable text found. Try a clearer photo or a text-based PDF.');
    } catch (err) {
      setError(err.message || 'Could not read this file.');
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  const addSelected = () => {
    const toAdd = result.skills.filter((s) => picked[s.name] && !have.has(s.name.toLowerCase()));
    onAddSkills(toAdd);
    setPicked({});
  };

  const selectedCount = Object.values(picked).filter(Boolean).length;

  return (
    <div className="p-4 rounded-lg border border-neutral-200 bg-white space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-neutral-900 flex items-center gap-1.5"><ScanText className="w-4 h-4" /> Read my resume (OCR)</p>
          <p className="text-[11px] text-neutral-500">Upload a PDF or a photo of your resume — we read it in your browser and suggest skills to add.</p>
        </div>
        <label className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium cursor-pointer hover:bg-neutral-50 flex-shrink-0 ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanText className="w-3.5 h-3.5" />}
          {busy ? 'Reading…' : 'Choose file'}
          <input type="file" accept="application/pdf,.pdf,image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
        </label>
      </div>

      {busy && status && <p className="text-[11px] text-neutral-500">{status}</p>}
      {error && <p className="text-[11px] text-red-600">{error}</p>}

      {result && (
        <div className="space-y-3">
          <p className="text-[11px] text-neutral-500">
            Read using {result.method === 'ocr' ? 'OCR (image text recognition)' : 'the PDF text layer'} • {result.skills.length} skills found
          </p>
          {result.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {result.skills.map((s) => {
                const already = have.has(s.name.toLowerCase());
                const on = !!picked[s.name];
                return (
                  <button
                    key={s.name}
                    type="button"
                    disabled={already}
                    onClick={() => setPicked((p) => ({ ...p, [s.name]: !p[s.name] }))}
                    className={`text-[11px] px-2 py-1 rounded-md border inline-flex items-center gap-1 transition-colors ${
                      already ? 'border-neutral-200 bg-neutral-50 text-neutral-400' : on ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                    title={already ? 'Already on your profile' : s.category}
                  >
                    {already || on ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {s.name}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button size="xs" onClick={addSelected} disabled={!selectedCount}>Add {selectedCount || ''} skill{selectedCount === 1 ? '' : 's'} to profile</Button>
            <details className="text-[11px] text-neutral-500">
              <summary className="cursor-pointer">View extracted text</summary>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap bg-neutral-50 border border-neutral-200 rounded p-2 text-[10px]">{result.text.trim().slice(0, 5000)}</pre>
            </details>
          </div>
        </div>
      )}
    </div>
  );
};
