export type LearningStep = { key: string; label: string };
export type LearningPath = { key: string; title: string; description: string; steps: LearningStep[] };

export const LEARNING_PATHS: LearningPath[] = [
  {
    key: "remote-ready",
    title: "Get remote-ready",
    description: "The basics most remote job postings expect you to already have covered.",
    steps: [
      { key: "cv", label: "Upload a CV" },
      { key: "headline", label: "Write a clear headline" },
      { key: "skills", label: "List at least 5 skills" },
      { key: "alert", label: "Set up a job alert" },
    ],
  },
  {
    key: "async-communication",
    title: "Async communication",
    description: "Core skill for distributed teams across timezones.",
    steps: [
      { key: "writing", label: "Practice writing a status update with no live Q&A" },
      { key: "docs", label: "Document a decision instead of explaining it live" },
      { key: "overlap", label: "Plan a week assuming only 2 hours of timezone overlap" },
    ],
  },
  {
    key: "interview-prep",
    title: "Interview prep",
    description: "Use Interview Coach to practice out loud, not just read questions.",
    steps: [
      { key: "behavioral", label: "Practice 2 behavioral questions" },
      { key: "technical", label: "Practice 2 technical questions" },
      { key: "remote", label: "Practice 1 remote-work question" },
    ],
  },
];
