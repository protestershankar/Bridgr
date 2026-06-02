import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

interface WorkerUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

interface Skill {
  id: string;
  name: string;
}

interface WorkerSkillItem {
  skill: Skill;
  proficiency_level: string;
}

interface WorkerDocumentItem {
  id: string;
  doc_type: string;
  filename: string;
  file_url: string;
  uploaded_at: string;
}

interface WorkerProfile {
  id: string;
  user_id: string;
  user: WorkerUser;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  dob: string | null;
  bio: string | null;
  experience_years: string | null;
  expected_rate_min: number | null;
  expected_rate_max: number | null;
  verification_status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'suspended' | 'flagged';
  trust_score: number;
  tier: string;
  id_proof_type: string | null;
  created_at: string;
  updated_at: string;
  skills: WorkerSkillItem[];
  documents: WorkerDocumentItem[];
}

export const useOnboarding = () => {
  const { data: profile, isLoading, isError, refetch } = useQuery<WorkerProfile>({
    queryKey: ['workerOnboardingProfile'],
    queryFn: async () => {
      const { data } = await apiClient.get<WorkerProfile>('/workers/me');
      return data;
    },
    retry: false,
  });

  // Calculate maximum completed step based on data completeness
  let maxCompletedStep = 0;

  if (profile) {
    const hasStep1 = !!(
      profile.full_name && 
      profile.phone && 
      profile.city && 
      profile.dob
    );

    const hasStep2 = !!(
      hasStep1 &&
      profile.experience_years &&
      profile.bio &&
      profile.expected_rate_min !== null &&
      profile.skills.length > 0
    );

    const hasStep3 = !!(
      hasStep2 &&
      profile.documents.some((d) => d.doc_type === 'resume')
    );

    // Step 4 is optional ("Skip for now" / portfolio)
    const hasStep4 = hasStep3;

    const hasStep5 = !!(
      hasStep4 &&
      profile.id_proof_type &&
      profile.documents.some((d) => d.doc_type === 'id_proof')
    );

    if (hasStep5) maxCompletedStep = 5;
    else if (hasStep4) maxCompletedStep = 4;
    else if (hasStep3) maxCompletedStep = 3;
    else if (hasStep2) maxCompletedStep = 2;
    else if (hasStep1) maxCompletedStep = 1;
  }

  return {
    profile,
    isLoading,
    isError,
    maxCompletedStep,
    refetch,
  };
};

export default useOnboarding;
