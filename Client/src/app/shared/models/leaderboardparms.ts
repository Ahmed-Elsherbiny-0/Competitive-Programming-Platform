export type LeaderboardParms = {
  pageIndex?: number | null;
  pageSize?: number | null;
};
export interface LeaderboardResponse {
  username: string;
  problemSolved: number;
  experience: number;
}
