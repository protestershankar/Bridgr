import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import { Briefcase, Search, Check } from 'lucide-react';

export const Jobs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedJobs, setAppliedJobs] = useState<string[]>([]);

  const mockJobs = [
    { id: 'job_1', title: 'React Hooks Refactoring', budget: 450, client: 'Alpha Corp', description: 'Clean up legacy React components by converting them into functional components with custom hooks.', tags: ['React', 'TypeScript'] },
    { id: 'job_2', title: 'Axios API Client Setup', budget: 350, client: 'Beta LLC', description: 'Create a clean Axios client with JWT interceptors, token refresh flow, and error catching.', tags: ['Axios', 'JWT', 'JS'] },
    { id: 'job_3', title: 'Tailwind CSS Landing Page', budget: 600, client: 'Gamma Inc', description: 'Convert Figma designs of a SaaS landing page into pixel-perfect responsive Tailwind layout.', tags: ['Tailwind', 'HTML'] },
  ];

  const handleApply = (id: string) => {
    setAppliedJobs([...appliedJobs, id]);
  };

  const filteredJobs = mockJobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Browse Job Postings</h2>
          <p className="text-sm text-slate-400 mt-1">Search and apply to verified development projects</p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by job title, skill tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
          />
        </div>

        {/* Jobs list */}
        <div className="space-y-6">
          {filteredJobs.length === 0 ? (
            <p className="text-sm text-slate-500">No jobs found matching your criteria.</p>
          ) : (
            filteredJobs.map((job) => {
              const isApplied = appliedJobs.includes(job.id);
              return (
                <div key={job.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-3 max-w-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white leading-tight">{job.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{job.client} • Budget: ${job.budget}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{job.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.tags.map((t, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleApply(job.id)}
                    disabled={isApplied}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shrink-0 ${
                      isApplied
                        ? 'bg-slate-800 text-slate-500 border border-slate-700/50 shadow-none'
                        : 'bg-indigo-600 hover:bg-indigo-550 text-white shadow-indigo-600/10 hover:scale-[1.01]'
                    }`}
                  >
                    {isApplied ? (
                      <span className="flex items-center gap-1.5">
                        <Check className="w-4 h-4" /> Applied
                      </span>
                    ) : (
                      'Apply Now'
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
export default Jobs;
