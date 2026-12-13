// ======================================================================
//  API shapes  (what the .NET backend returns / expects)
// ======================================================================
export interface ProblemDto {
  id: number;
  title: string;
  statement: string; // markdown
  inputFormat: string; // markdown
  outputFormat: string; // markdown
  constraints: string; // one constraint per line
  difficulty: number;
  timeLimitMs: number;
  memoryLimitMb: number;
  topics: string[];
  testCases: TestCaseDto[];
  submissions: SubmissionDto[]; // your own submissions for this problem
}

export interface TestCaseDto {
  id: number;
  input: string;
  expectedOutput: string;
  isSample: boolean; // only samples are shown to the user
  sortOrder: number;
}

/** POST /submission returns only the new id */
export interface SubmitResponse {
  id: number;
}

export interface SubmitRequest {
  problemId: number;
  language: number;
  sourceCode: string;
  groupId?: number; // the group this submission belongs to (omitted = no group)
}

export interface SubmissionDto {
  id: number;
  problemId: number;
  problemTitle?: string; // only inside problem.submissions
  sourceCode?: string; // only inside problem.submissions
  language: number;
  verdict: number;
  timeMs: number | null;
  memoryKb: number | null;
  failedTestCaseOrder: number | null;
  compilerOutput: string | null;
  createdAt: string;
}

// ======================================================================
//  Enum mappings  -> EDIT THESE to match your backend enums (one place)
// ======================================================================
export type LangKey = 'cpp' | 'python' | 'java';

export interface LanguageInfo {
  id: number; // value sent to the API
  key: LangKey;
  label: string;
}

export const LANGUAGES: LanguageInfo[] = [
  { id: 1, key: 'cpp', label: 'C++' },
  { id: 2, key: 'python', label: 'Python' },
  { id: 3, key: 'java', label: 'Java' },
];

export type VerdictTone = 'pending' | 'ok' | 'bad';
export interface VerdictInfo {
  label: string;
  tone: VerdictTone;
}

// Worked out from your data: correct code with time + memory has verdict 3 (= Accepted),
// verdict 2 has no time/memory (= still judging), Python errors on C++ code have verdict 7.
// 1 and 4-6 and 8 are guesses -> send me the real enum if they differ.
export const VERDICTS: Record<number, VerdictInfo> = {
  0: { label: 'Pending', tone: 'pending' },
  1: { label: 'Pending', tone: 'pending' },
  2: { label: 'Running', tone: 'pending' },
  3: { label: 'Accepted', tone: 'ok' },
  4: { label: 'Wrong Answer', tone: 'bad' },
  5: { label: 'Time Limit Exceeded', tone: 'bad' },
  6: { label: 'Memory Limit Exceeded', tone: 'bad' },
  7: { label: 'Runtime Error', tone: 'bad' },
  8: { label: 'Compilation Error', tone: 'bad' },
};

export const DIFFICULTIES: Record<number, { label: string; cls: string }> = {
  1: { label: 'Easy', cls: 'bg-green-500/15 text-green-500 ring-green-500/30' },
  2: { label: 'Medium', cls: 'bg-amber-500/15 text-amber-500 ring-amber-500/30' },
  3: { label: 'Hard', cls: 'bg-red-500/15 text-red-500 ring-red-500/30' },
};

export const STARTER: Record<LangKey, string> = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    // write your solution here

    return 0;
}
`,
  python: `# write your solution here
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // write your solution here
    }
}
`,
};
