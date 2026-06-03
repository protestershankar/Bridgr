import React, { useState } from 'react';
import { ClientJobCreatePayload } from '../../api/jobs';
import { Briefcase, DollarSign, Calendar, Users, ListPlus, Send } from 'lucide-react';

interface JobBriefFormProps {
  onSubmit: (payload: ClientJobCreatePayload) => void;
  isSubmitting?: boolean;
}

export const JobBriefForm: React.FC<JobBriefFormProps> = ({ onSubmit, isSubmitting = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [teamSize, setTeamSize] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [deadline, setDeadline] = useState('');
  const [paymentType, setPaymentType] = useState('Fixed Price');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skillsList = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      required_skills: skillsList,
      skills: skillsList,
      budget: parseFloat(budget) || 0,
      currency: 'USD',
      deadline: new Date(deadline).toISOString(),
      timeline: timeline.trim() || undefined,
      team_size: teamSize.trim() || undefined,
      deliverables: deliverables.trim() || undefined,
      payment_type: paymentType,
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="p-8 rounded-2xl border border-slate-850 bg-slate-900/40 backdrop-blur-md shadow-xl space-y-6 font-sans">
      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-850">
        <Briefcase className="w-5 h-5 text-indigo-400" />
        <div>
          <h2 className="text-base font-bold text-white">Submit a New Job Brief</h2>
          <p className="text-[10px] text-slate-500 mt-0.5">Specify job details to convert into a worker-facing listing.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Title */}
        <div className="md:col-span-2 space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase">Job Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Design a Glassmorphic SaaS Dashboard with TailwindCSS"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2 space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase">Detailed Description</label>
          <textarea
            required
            placeholder="Describe the target audience, project objectives, tech stack, and design expectations..."
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors resize-none"
          />
        </div>

        {/* Budget */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-slate-550" /> Client Budget (USD)
          </label>
          <input
            type="number"
            required
            min="1"
            placeholder="e.g. 1500"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Deadline */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-550" /> Project Deadline
          </label>
          <input
            type="date"
            required
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Required Skills */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1.5">
            <ListPlus className="w-3.5 h-3.5 text-slate-550" /> Skills (Comma-separated)
          </label>
          <input
            type="text"
            required
            placeholder="e.g. React, TailwindCSS, Figma"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Payment Type */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase">Payment Type</label>
          <select
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          >
            <option value="Fixed Price">Fixed Price</option>
            <option value="Hourly Rate">Hourly Rate</option>
            <option value="Milestone-Based">Milestone-Based</option>
          </select>
        </div>

        {/* Timeline */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase">Timeline / Duration</label>
          <input
            type="text"
            placeholder="e.g. 3 Weeks"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Team Size */}
        <div className="space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-550" /> Suggested Team Size
          </label>
          <input
            type="text"
            placeholder="e.g. 1 Developer, 1 QA"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          />
        </div>

        {/* Deliverables */}
        <div className="md:col-span-2 space-y-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase">Key Deliverables</label>
          <textarea
            placeholder="List final source code repository, Figma source files, production deployments..."
            rows={3}
            value={deliverables}
            onChange={(e) => setDeliverables(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors resize-none"
          />
        </div>
      </div>

      <div className="pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-900/10 flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:pointer-events-none"
        >
          <Send className="w-4 h-4" />
          {isSubmitting ? 'Submitting Brief...' : 'Submit Job Brief'}
        </button>
      </div>
    </form>
  );
};
export default JobBriefForm;
