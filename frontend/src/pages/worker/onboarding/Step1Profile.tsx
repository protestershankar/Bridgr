import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { User, Phone, MapPin, Calendar, Loader2 } from 'lucide-react';

const step1Schema = z.object({
  full_name: z.string().min(2, 'Full Name must be at least 2 characters'),
  phone: z.string().min(8, 'Phone number must be at least 8 digits'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of Birth must be in YYYY-MM-DD format'),
});

type Step1FormValues = z.infer<typeof step1Schema>;

export const Step1Profile: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading } = useOnboarding();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      full_name: '',
      phone: '',
      city: '',
      dob: '',
    },
  });

  // Pre-populate fields once profile loads
  useEffect(() => {
    if (profile) {
      setValue('full_name', profile.full_name || '');
      setValue('phone', profile.phone || '');
      setValue('city', profile.city || '');
      setValue('dob', profile.dob || '');
    }
  }, [profile, setValue]);

  const mutation = useMutation({
    mutationFn: async (values: Step1FormValues) => {
      const { data } = await apiClient.patch('/workers/me/step/1', values);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      navigate('/w/onboarding/2');
    },
  });

  const onSubmit = (values: Step1FormValues) => {
    mutation.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h2 className="text-xl font-bold text-white">Personal Profile</h2>
        <p className="text-xs text-slate-400 mt-1">
          Tell us about yourself. Your contact details are kept secure and only used for internal validations.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-600" />
            <input
              type="text"
              placeholder="e.g. John Doe"
              {...register('full_name')}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
            />
          </div>
          {errors.full_name && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.full_name.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-600" />
            <input
              type="tel"
              placeholder="e.g. +91 9876543210"
              {...register('phone')}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
            />
          </div>
          {errors.phone && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.phone.message}</p>
          )}
        </div>

        {/* City */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            City
          </label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-600" />
            <input
              type="text"
              placeholder="e.g. Mumbai"
              {...register('city')}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
            />
          </div>
          {errors.city && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.city.message}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Date of Birth
          </label>
          <div className="relative">
            <Calendar className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-600" />
            <input
              type="date"
              {...register('dob')}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
            />
          </div>
          {errors.dob && (
            <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.dob.message}</p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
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

export default Step1Profile;
