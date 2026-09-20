export type VibeCoachConstraintValue = string | number | boolean | string[];

export type VibeCoachAudience = {
  name: string;
  slug: string;
};

export type VibeCoachConstraint = {
  key: string;
  value: VibeCoachConstraintValue;
};

export type VibeCoachRubric = {
  key: string;
  weight: number;
  description: string;
};

export type VibeCoachProblemSummary = {
  id: number;
  slug: string;
  title: string;
  thumbnailUrl: string | null;
  thumbnailAlt: string | null;
  displayOrder: number;
};

export type VibeCoachProblemListResponse = {
  audienceName: string;
  audienceSlug: string;
  problems: VibeCoachProblemSummary[];
};

export type VibeCoachProblemResponse = VibeCoachProblemSummary & {
  audienceName: string;
  audienceSlug: string;
  learningObjective: string;
  scenario: string;
  constraints: VibeCoachConstraint[];
  expectedOutput: string[];
  rubric: VibeCoachRubric[];
  exemplarPrompt: string;
  exemplarResponse: string;
};
