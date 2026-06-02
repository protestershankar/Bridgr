import { apiClient } from './client';

export interface SkillTest {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  skillName: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  score?: number;
  status: 'started' | 'completed' | 'failed' | 'passed';
  startedAt: string;
  completedAt?: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
}

export const testsApi = {
  getAvailableTests: async (): Promise<SkillTest[]> => {
    const { data } = await apiClient.get<SkillTest[]>('/tests');
    return data;
  },

  getTestById: async (id: string): Promise<SkillTest> => {
    const { data } = await apiClient.get<SkillTest>(`/tests/${id}`);
    return data;
  },

  startAttempt: async (testId: string): Promise<TestAttempt> => {
    const { data } = await apiClient.post<TestAttempt>(`/tests/${testId}/attempts`);
    return data;
  },

  getQuestions: async (attemptId: string): Promise<Question[]> => {
    const { data } = await apiClient.get<Question[]>(`/tests/attempts/${attemptId}/questions`);
    return data;
  },

  submitAnswers: async (
    attemptId: string,
    answers: Record<string, string>
  ): Promise<TestAttempt> => {
    const { data } = await apiClient.post<TestAttempt>(
      `/tests/attempts/${attemptId}/submit`,
      { answers }
    );
    return data;
  },

  getAttempts: async (workerId?: string): Promise<TestAttempt[]> => {
    const params = workerId ? { workerId } : undefined;
    const { data } = await apiClient.get<TestAttempt[]>('/tests/attempts', { params });
    return data;
  },
};
