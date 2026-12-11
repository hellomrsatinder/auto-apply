export type InterviewQuestion = { id: string; category: string; text: string };

export const QUESTION_BANK: InterviewQuestion[] = [
  { id: "b1", category: "Behavioral", text: "Tell me about a time you disagreed with a teammate. How did you handle it?" },
  { id: "b2", category: "Behavioral", text: "Describe a project that failed. What did you learn?" },
  { id: "b3", category: "Behavioral", text: "How do you prioritize when everything feels urgent?" },
  { id: "t1", category: "Technical", text: "Walk me through how you'd debug a production issue you've never seen before." },
  { id: "t2", category: "Technical", text: "Explain a technical decision you made and the tradeoffs you weighed." },
  { id: "t3", category: "Technical", text: "How do you approach learning a new tool or language on the job?" },
  { id: "r1", category: "Remote work", text: "How do you stay aligned with a team you rarely see in person?" },
  { id: "r2", category: "Remote work", text: "Describe your ideal async communication setup." },
  { id: "r3", category: "Remote work", text: "How do you handle a timezone overlap of only a couple hours a day?" },
];

export const CATEGORIES = [...new Set(QUESTION_BANK.map((q) => q.category))];
