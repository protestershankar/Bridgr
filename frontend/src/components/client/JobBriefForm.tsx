import React, { useState } from 'react';
import { Plus, X, Briefcase, DollarSign, Tag } from 'lucide-react';

interface JobBriefFormProps {
  onSubmit: (data: { title: string; description: string; budget: number; skills: string[] }) => void;
  isLoading?: boolean;
}

export const JobBriefForm: React.FC<JobBriefFormProps> = ({ onSubmit, isLoading }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState<number | ''>('');
  const [skills, setSkills] = useState<string[]>([]);
  const [currentSkill, setCurrentSkill] = useState('');

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()]);
      setCurrentSkill('');
    }
  };

  const removeSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, i) => i !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !budget) return;
    onSubmit({
      title,
      description,
      budget: Number(budget),
      skills,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      {/* Title */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Job Title</label>
        <div className="relative">
          <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
          <input
            type="text"
            required
            placeholder="e.g. Senior React Developer to build dashboard UI"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Job Description</label>
        <textarea
          required
          rows={5}
          placeholder="Describe the tasks, deliverable formats, requirements, and scope of work..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors resize-y"
        />
      </div>

      {/* Budget */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Estimated Budget (USD)</label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
          <input
            type="number"
            required
            placeholder="500"
            value={budget}
            onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : '')}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
          />
        </div>
      </div>

      {/* Skills Required */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Skills Tags</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="e.g. React, Tailwind CSS, TypeScript"
              value={currentSkill}
              onChange={(e) => setCurrentSkill(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={addSkill}
            className="px-4 bg-slate-850 hover:bg-slate-800 text-white rounded-xl flex items-center justify-center transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Selected skills badges */}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-500/10 border border-indigo-500/30 text-indigo-400"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="hover:text-white transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/10"
      >
        {isLoading ? 'Creating Job...' : 'Create Job Listing'}
      </button>
    </form>
  );
};
export default JobBriefForm;
