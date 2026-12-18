'use client';
import { useRef } from 'react';

export default function ImagePicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);

  const pick = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => onChange(String(r.result));
    r.readAsDataURL(f);
    if (input.current) input.current.value = ''; // lets you re-pick the same file after removing it
  };

  return (
    <div>
      <label className="lbl">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <div className="relative">
            <img src={value} alt="" className="h-10 max-w-[120px] rounded border border-slate-200 bg-white object-contain" />
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => onChange('')}
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-sm leading-none text-white shadow hover:bg-red-700"
            >
              ×
            </button>
          </div>
        )}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/svg+xml" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="btn" onClick={() => input.current?.click()}>{value ? 'Change' : 'Choose file'}</button>
        {value && <button type="button" className="btn" onClick={() => onChange('')}>Remove</button>}
      </div>
    </div>
  );
}
