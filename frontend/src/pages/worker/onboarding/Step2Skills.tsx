import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { ArrowLeft, Loader2, DollarSign, Check } from 'lucide-react';

interface Skill {
  id: string;
  name: string;
}

const step2Schema = z.object({
  skills: z.array(
    z.object({
      skill_id: z.string(),
      proficiency_level: z.string(),
    })
  ).min(1, 'Please select at least one skill'),
  experience_years: z.string().min(1, 'Please select your experience'),
  expected_rate_min: z.number().min(0, 'Min rate must be positive'),
  expected_rate_max: z.number().min(0, 'Max rate must be positive'),
  bio: z.string().min(50, 'Biography must be at least 50 characters long'),
}).refine(data => data.expected_rate_max >= data.expected_rate_min, {
  message: "Max rate cannot be less than min rate",
  path: ["expected_rate_max"]
});

type Step2FormValues = z.infer<typeof step2Schema>;

export const Step2Skills: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading: isProfileLoading } = useOnboarding();

  // Selected skill IDs list for UI state
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  // 1. Fetch available skills
  const { data: availableSkills = [], isLoading: isSkillsLoading } = useQuery<Skill[]>({
    queryKey: ['availableSkills'],
    queryFn: async () => {
      const { data } = await apiClient.get<Skill[]>('/workers/skills');
      return data;
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      skills: [],
      experience_years: '',
      expected_rate_min: 0,
      expected_rate_max: 0,
      bio: '',
    },
  });

  const bioText = watch('bio') || '';

  // Pre-populate fields once profile loads
  useEffect(() => {
    if (profile) {
      const parsedSkills = profile.skills.map((s) => ({
        skill_id: s.skill.id,
        proficiency_level: s.proficiency_level,
      }));
      setValue('skills', parsedSkills);
      setSelectedSkills(profile.skills.map((s) => s.skill.id));
      
      setValue('experience_years', profile.experience_years || '');
      setValue('expected_rate_min', profile.expected_rate_min || 0);
      setValue('expected_rate_max', profile.expected_rate_max || 0);
      setValue('bio', profile.bio || '');
    }
  }, [profile, setValue]);

  const mutation = useMutation({
    mutationFn: async (values: Step2FormValues) => {
      const { data } = await apiClient.patch('/workers/me/step/2', values);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      navigate('/w/onboarding/3');
    },
  });

  const toggleSkill = (skillId: string) => {
    let nextSkills = [...selectedSkills];
    if (nextSkills.includes(skillId)) {
      nextSkills = nextSkills.filter((id) => id !== skillId);
    } else {
      nextSkills.push(skillId);
    }
    setSelectedSkills(nextSkills);
    
    // Sync with form value
    const skillObjects = nextSkills.map((id) => ({
      skill_id: id,
      proficiency_level: 'intermediate',
    }));
    setValue('skills', skillObjects, { shouldValidate: true });
  };

  const onSubmit = (values: Step2FormValues) => {
    mutation.mutate(values);
  };

  const isPageLoading = isProfileLoading || isSkillsLoading;

  if (isPageLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h2 className="text-xl font-bold text-white">Skills & Rate Expectations</h2>
        <p className="text-xs text-slate-400 mt-1">
          Specify your core development stack, expected hourly payout rates (USD), and a brief biography detailing your background.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-5">
        {/* Skills Multi-select clickable tag cloud */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Select Your Core Skills
          </label>
          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-slate-950 rounded-xl border border-slate-850">
            {availableSkills.map((skill) => {
              const isSelected = selectedSkills.includes(skill.id);
              return (
                <button
                  type="button"
                  key={skill.id}
                  onClick={() => toggleSkill(skill.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                    isSelected 
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400 font-bold' 
                      : 'bg-slate-900 border-slate-850 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-indigo-400" />}
                  {skill.name}
                </button>
              );
            })}
          </div>
          {errors.skills && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.skills.message}</p>
          )}
        </div>

        {/* Experience Dropdown */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Years of Experience
          </label>
          <select
            {...register('experience_years')}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
          >
            <option value="">Select your experience level...</option>
            <option value="<1">&lt; 1 Year</option>
            <option value="1-2">1 - 2 Years</option>
            <option value="2-5">2 - 5 Years</option>
            <option value="5-10">5 - 10 Years</option>
            <option value="10+">10+ Years</option>
          </select>
          {errors.experience_years && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.experience_years.message}</p>
          )}
        </div>

        {/* Expected Hourly Rate Min & Max */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Min Expected Rate (USD/hr)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-600" />
              <input
                type="number"
                placeholder="e.g. 15"
                {...register('expected_rate_min', { valueAsNumber: true })}
                className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
              />
            </div>
            {errors.expected_rate_min && (
              <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.expected_rate_min.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Max Expected Rate (USD/hr)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-600" />
              <input
                type="number"
                placeholder="e.g. 35"
                {...register('expected_rate_max', { valueAsNumber: true })}
                className="w-full bg-slate-955 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
              />
            </div>
            {errors.expected_rate_max && (
              <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.expected_rate_max.message}</p>
            )}
          </div>
        </div>

        {/* Biography */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Short Biography
            </label>
            <span className={`text-[9px] font-bold ${bioText.length >= 50 ? 'text-indigo-400' : 'text-slate-600'}`}>
              {bioText.length} / 50 min chars
            </span>
          </div>
          <textarea
            rows={4}
            placeholder="Tell us about your background, projects you've worked on, and core expertise. Minimum 50 characters required."
            {...register('bio')}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl p-4 text-xs text-white outline-none transition-colors resize-none placeholder:text-slate-600"
          />
          {errors.bio && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.bio.message}</p>
          )}
        </div>

        {/* Actions buttons */}
        <div className="pt-4 flex justify-between">
          <button
            type="button"
            onClick={() => navigate('/w/onboarding/1')}
            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-350 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-indigo-900/10 flex items-center gap-2"
          >
            {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save & Continue
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step2Skills;
