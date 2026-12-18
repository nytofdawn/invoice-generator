import { Party } from '@/lib/types';
import ImagePicker from './ImagePicker';

export default function PartyFields({ value, onChange }: { value: Party; onChange: (p: Party) => void }) {
  const set = (k: keyof Party) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <div className="space-y-3">
      <ImagePicker label="Company logo" value={value.logo} onChange={(v) => onChange({ ...value, logo: v })} />
      <div><label className="lbl">Company name</label><input className="field" value={value.company} onChange={set('company')} /></div>
      <div><label className="lbl">Contact / full name</label><input className="field" value={value.name} onChange={set('name')} /></div>
      <div><label className="lbl">Address</label><textarea className="field" rows={3} value={value.address} onChange={set('address')} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="lbl">Email</label><input className="field" value={value.email} onChange={set('email')} /></div>
        <div><label className="lbl">Tax ID</label><input className="field" value={value.taxId} onChange={set('taxId')} /></div>
      </div>
    </div>
  );
}
