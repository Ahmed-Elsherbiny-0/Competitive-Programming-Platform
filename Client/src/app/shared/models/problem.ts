// ======================================================================
//  API shapes (exactly what your backend returns)  ->  DTOs
// ======================================================================
export interface ProblemDto {
  id: number;
  title: string;
  difficulty: number; // 1 = Easy, 2 = Medium, 3 = Hard
  topics: string[];
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number; // 0-100
  status: number; // ASSUMPTION: 0 = not started, 1 = attempted, 2 = solved  (change STATUS_FROM_API below if yours differs)
}

/** GET problems -> paged response */
export interface ProblemsPageDto {
  pageSize: number;
  pageIndex: number; // starts at 1
  count: number; // total rows for the current filters
  data: ProblemDto[];
}

// ======================================================================
//  App shapes (what the components use)
// ======================================================================
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ProblemStatus = 'solved' | 'attempted' | 'todo';

export interface Problem {
  id: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  submissions: number;
  accepted: number;
  acceptance: number; // 0-100
  status: ProblemStatus;
}

/** What the Problem Set asks for */
export interface ProblemQuery {
  search: string;
  difficulty: 'All' | Difficulty;
  status: 'All' | ProblemStatus; //
  page: number; // starts at 1
  pageSize: number;
}

/** One page for the UI */
export interface ProblemPage {
  items: Problem[];
  total: number;
}

// ======================================================================
//  number <-> text tables
// ======================================================================
export const DIFFICULTY_FROM_API: Record<number, Difficulty> = {
  1: 'Easy',
  2: 'Medium',
  3: 'Hard',
};
export const STATUS_FROM_API: Record<number, ProblemStatus> = {
  0: 'todo',
  1: 'attempted',
  2: 'solved',
};

export const DIFFICULTY_TO_API: Record<Difficulty, number> = { Easy: 1, Medium: 2, Hard: 3 };
export const STATUS_TO_API: Record<ProblemStatus, number> = { todo: 0, attempted: 1, solved: 2 };

// ======================================================================
//  mappers  DTO -> app
// ======================================================================
export function mapProblem(d: ProblemDto): Problem {
  return {
    id: d.id,
    title: d.title,
    difficulty: DIFFICULTY_FROM_API[d.difficulty] ?? 'Easy',
    topics: d.topics ?? [],
    submissions: d.totalSubmissions,
    accepted: d.acceptedSubmissions,
    acceptance: Math.round((d.acceptanceRate ?? 0) * 10) / 10,
    status: STATUS_FROM_API[d.status] ?? 'todo',
  };
}

export function mapProblemsPage(res: ProblemsPageDto): ProblemPage {
  return { items: (res.data ?? []).map(mapProblem), total: res.count ?? 0 };
}

/** Query-string for the problems endpoint. CHANGE THE NAMES if your API uses different ones. */
export function toProblemParams(q: ProblemQuery): Record<string, string | number> {
  const p: Record<string, string | number> = { pageIndex: q.page, pageSize: q.pageSize };
  if (q.search.trim()) p['search'] = q.search.trim();
  if (q.difficulty !== 'All') p['difficulty'] = DIFFICULTY_TO_API[q.difficulty];
  if (q.status !== 'All') p['status'] = STATUS_TO_API[q.status];
  return p;
}
