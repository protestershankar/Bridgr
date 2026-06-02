import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import FileUpload from '../../components/shared/FileUpload';
import { Settings, Info, Link as LinkIcon, Building } from 'lucide-react';

export const Profile: React.FC = () => {
  const [companyName, setCompanyName] = useState('Alpha Corp');
  const [description, setDescription] = useState('Builds enterprise software applications and system-wide integrations.');
  const [website, setWebsite] = useState('https://alphacorp.com');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleUploadSuccess = (url: string) => {
    setLogoUrl(url);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Company Profile Settings</h2>
          <p className="text-sm text-slate-400 mt-1">Configure company profiles, upload branding assets, and set contact details</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main profile form */}
          <form onSubmit={handleSave} className="lg:col-span-2 space-y-6 p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
            {/* Company Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Company Name</label>
              <div className="relative">
                <Building className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Company Description</label>
              <div className="relative">
                <Info className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors resize-none"
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Website URL</label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="url"
                  required
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold text-xs rounded-xl transition-all shadow-md shadow-indigo-600/10"
            >
              {saved ? 'Settings Saved' : 'Save Profiles'}
            </button>
          </form>

          {/* Logo upload wrapper */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl space-y-6">
            <div>
              <h3 className="text-sm font-bold text-white mb-1.5 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-indigo-400" /> Branding Asset
              </h3>
              <p className="text-xs text-slate-450 leading-relaxed">
                Upload a company logo (.png, .jpeg). Recommended size is 500x500 pixels.
              </p>
            </div>
            
            <FileUpload onUploadSuccess={handleUploadSuccess} folder="company-logos" allowedTypes={['image/png', 'image/jpeg']} />

            {logoUrl && (
              <div className="mt-4 p-3.5 rounded-xl border border-slate-800 bg-slate-950 flex items-center gap-3">
                <img src={logoUrl} alt="Company Logo" className="w-10 h-10 object-contain rounded bg-slate-900 border border-slate-800" />
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-white truncate">Logo Asset Linked</p>
                  <a href={logoUrl} target="_blank" rel="noreferrer" className="text-[10px] text-indigo-400 underline truncate block">Open file</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Profile;
