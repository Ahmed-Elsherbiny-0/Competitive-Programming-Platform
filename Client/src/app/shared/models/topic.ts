// ======================================================================
//  API shapes (exactly what your backend returns)  ->  DTOs
// ======================================================================
export interface AnswerDto {
  id?: number; // needed to vote
  content: string;
  isCorrect: boolean;
  explanation: string | null;
}
export interface QuestionDto {
  id?: number; // needed to vote
  content: string;
  answers: AnswerDto[];
}
export interface TestDto {
  id: number;
  topicId: number;
  title: string;
  questions: QuestionDto[];
}
export interface TopicDto {
  content: string; // markdown (the README of the topic)
  title: string;
  tests: TestDto[];
  timeToRead: number; // minutes (0 = unknown)
  isCompleted: boolean;
}

/** GET api/topic/get-topics?planId=1 -> paged response */
export interface TopicsPageDto {
  pageSize: number;
  pageIndex: number; // starts at 1
  count: number; // total topics in the plan
  data: TopicDto[];
}

/** POST: save the answers a user picked in one test */
export interface VoteTestDto {
  testId: number;
  voteAnswers: { questionId: number; answerId: number }[];
}

// ======================================================================
//  App shapes (what the component uses)
// ======================================================================
export interface Question {
  id: number | null;
  q: string;
  options: string[];
  answer: number; // index of the correct option (-1 = the backend did not set one)
  graded: boolean; // false when no option is marked correct -> shown, but not scored
  explanations: (string | null)[]; // one per option
  answerIds: (number | null)[]; // one per option (used for voting)
}

export interface Quiz {
  id: number;
  title: string;
  questions: Question[];
}

export interface Topic {
  title: string;
  content: string;
  minutes: number;
  completed: boolean;
  quizzes: Quiz[];
  /** false = placeholder built from the names-only endpoint (content not loaded yet) */
  loaded: boolean;
}

// ======================================================================
//  mappers  DTO -> app
// ======================================================================
export function mapQuiz(d: TestDto): Quiz {
  const questions: Question[] = (d.questions ?? [])
    .map((q) => {
      const answers = q.answers ?? [];
      const answer = answers.findIndex((a) => a.isCorrect);
      return {
        id: q.id ?? null,
        q: q.content,
        options: answers.map((a) => a.content),
        answer,
        graded: answer >= 0,
        explanations: answers.map((a) => a.explanation ?? null),
        answerIds: answers.map((a) => a.id ?? null),
      };
    })
    .filter((q) => q.options.length > 0); // only drop questions that have no answers at all
  return { id: d.id, title: d.title, questions };
}

/** some rows were saved with literal "\\n" instead of real new lines -> fix them so markdown renders */
function fixMarkdown(s: string) {
  return !s.includes('\n') && s.includes('\\n') ? s.replace(/\\n/g, '\n').replace(/\\"/g, '"') : s;
}

export function mapTopic(d: TopicDto): Topic {
  return {
    title: (d.title ?? '').trim(),
    content: fixMarkdown(d.content ?? ''),
    minutes: d.timeToRead ?? 0,
    completed: !!d.isCompleted,
    quizzes: (d.tests ?? []).map(mapQuiz),
    loaded: true,
  };
}

/** placeholder shown in the sidebar while the full topics are still loading */
export function placeholderTopic(title: string): Topic {
  return { title, content: '', minutes: 0, completed: false, quizzes: [], loaded: false };
}
