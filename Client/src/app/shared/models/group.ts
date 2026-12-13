export interface PhotoDto {
  publicId: string;
  url: string;
}

export interface GroupDto {
  id: number;
  name: string;
  description: string | null;
  photo: PhotoDto | null;
  createdAt: string;
  totalMembers: number;
  isMember?: boolean; // optional: if the backend sends it, it is used first
}

export interface Paged<T> {
  pageSize: number;
  pageIndex: number;
  count: number; // total number of items (all pages)
  data: T[];
}

export interface CreateGroupRequest {
  name: string;
  description: string;
}

export interface GroupQuery {
  pageIndex: number;
  pageSize: number;
  search?: string;
  mine?: boolean; // true -> get-my-groups (needs the token), false -> get-groups
}

// ======================================================================
//  Group page (problems / members / submissions / requests)
// ======================================================================
export interface GroupProblemDto {
  id: number;
  title: string;
  difficulty: number;
  topics: string[];
}

export interface GroupMemberDto {
  userId: string;
  userName: string;
  photo: PhotoDto | null;
  role: number; // 1 = admin (owner), 0 = member
  countProblemSolved: number;
  joinedAt: string;
}

export interface GroupSubmissionDto {
  submissionId: number;
  problemId: number;
  problemTitle: string;
  problemDifficulty: number;
  userId: string;
  userName: string;
  submittedAt: string;
  submissionStatus: number;
}

/** a user who asked to join (admin only) */
export interface JoinRequestDto {
  userId: string;
  userName: string;
  photo: PhotoDto | null;
  requestedAt?: string;
}

export interface AddProblemsRequest {
  groupId: number;
  problemIds: number[];
}

export interface AddMemberRequest {
  groupId: number;
  userName: string;
}

export const GROUP_ADMIN_ROLE = 1;

export const GROUP_DIFFICULTIES: Record<number, { label: string; cls: string }> = {
  1: { label: 'Easy', cls: 'bg-green-500/15 text-green-500 ring-green-500/30' },
  2: { label: 'Medium', cls: 'bg-amber-500/15 text-amber-500 ring-amber-500/30' },
  3: { label: 'Hard', cls: 'bg-red-500/15 text-red-500 ring-red-500/30' },
};

// same numbers as the problem page (3 = Accepted)
export const GROUP_STATUS: Record<number, { label: string; tone: 'ok' | 'bad' | 'pending' }> = {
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

/** one row of GET api/problem/get-problems (only the fields the picker needs) */
export interface PickerProblemDto {
  id: number;
  title: string;
  difficulty: number;
  topics?: string[];
}
