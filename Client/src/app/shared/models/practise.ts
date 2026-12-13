import { Difficulty, DIFFICULTY_FROM_API } from './problem';

// ======================================================================
//  API shapes (exactly what your backend returns)  ->  DTOs
// ======================================================================
export interface RoadmapProblemDto {
  problemId: number;
  title: string;
  difficulty: number;
  order: number;
  isSolved?: boolean;
}

export interface RoadmapTopicDto {
  topicId: number;
  title: string;
  order: number;
  problems: RoadmapProblemDto[];
}

/** GET plan -> one of these */
export interface RoadmapDto {
  id: number;
  title: string;
  description: string;
  level: number; // 1 = Beginner, 2 = Intermediate, 3 = Advanced
  topicsCount: number;
  problemsCount: number;
  topics: RoadmapTopicDto[];
}

/** GET all tracks -> array of these (no topics; `id` is optional until the backend adds it) */
export interface TrackDto {
  id?: number;
  title: string;
  description: string;
  level: number;
  topicsCount: number;
  problemsCount: number;
}

// ======================================================================
//  App shapes (what the components use)
// ======================================================================
export type TrackLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface RoadmapProblem {
  id: number;
  title: string;
  difficulty: Difficulty;
  solved: boolean;
}

export interface RoadmapTopic {
  id: number;
  order: number;
  title: string;
  problems: RoadmapProblem[];
}

/** "Your Roadmap" and every card in "Other Tracks" */
export interface Roadmap {
  id: number;
  title: string;
  description: string;
  level: TrackLevel;
  topicsCount: number;
  problemsCount: number;
  topics: RoadmapTopic[];
}

/** GET all plans -> array of these (no topics inside) */
export interface RoadmapSummaryDto {
  id?: number; // ask backend to add this, needed to open a track
  title: string;
  description: string;
  level: number;
  topicsCount: number;
  problemsCount: number;
}

/** a card in "Other Tracks" */
export interface RoadmapSummary {
  id?: number;
  title: string;
  description: string;
  level: TrackLevel;
  topicsCount: number;
  problemsCount: number;
}

export const LEVEL_FROM_API: Record<number, TrackLevel> = {
  1: 'Beginner',
  2: 'Intermediate',
  3: 'Advanced',
};

// ======================================================================
//  mappers  DTO -> app
// ======================================================================
export function mapRoadmap(d: RoadmapDto): Roadmap {
  const topics = [...(d.topics ?? [])]
    .sort((a, b) => a.order - b.order)
    .map((t) => ({
      id: t.topicId,
      order: t.order,
      title: t.title,
      problems: [...(t.problems ?? [])]
        .sort((a, b) => a.order - b.order)
        .map((p) => ({
          id: p.problemId,
          title: p.title,
          difficulty: DIFFICULTY_FROM_API[p.difficulty] ?? 'Easy',
          solved: !!p.isSolved,
        })),
    }));

  return {
    id: d.id,
    title: (d.title ?? '').trim(), // backend sends a trailing space: "Beginner C++ "
    description: d.description ?? '',
    level: LEVEL_FROM_API[d.level] ?? 'Beginner',
    topicsCount: d.topicsCount ?? topics.length,
    problemsCount: d.problemsCount ?? topics.reduce((n, t) => n + t.problems.length, 0),
    topics,
  };
}

export function mapRoadmapSummary(d: RoadmapSummaryDto): RoadmapSummary {
  return {
    id: d.id,
    title: (d.title ?? '').trim(),
    description: d.description ?? '',
    level: LEVEL_FROM_API[d.level] ?? 'Beginner',
    topicsCount: d.topicsCount ?? 0,
    problemsCount: d.problemsCount ?? 0,
  };
}

/** list item (no topics) -> Roadmap card. Uses id from the API if present, else 0. */
export function mapTrack(d: TrackDto): Roadmap {
  return {
    id: d.id ?? 0,
    title: (d.title ?? '').trim(),
    description: d.description ?? '',
    level: LEVEL_FROM_API[d.level] ?? 'Beginner',
    topicsCount: d.topicsCount ?? 0,
    problemsCount: d.problemsCount ?? 0,
    topics: [],
  };
}
