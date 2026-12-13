import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environment/environment.development';
import { LeaderboardParms, LeaderboardResponse } from '../../shared/models/leaderboardparms';

@Injectable({
  providedIn: 'root',
})
export class LeaderboardService {
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getLeaderboard(parms: LeaderboardParms | null) {
    let sendParms = new HttpParams();
    if (parms && parms.pageIndex != null)
      sendParms = sendParms.append('pageIndex', parms.pageIndex);
    if (parms && parms.pageSize != null) sendParms = sendParms.append('pageSize', parms.pageSize);
    return this.httpClient.get<LeaderboardResponse[]>(
      this.baseUrl + 'api/submission/get-leaderboard',
      {
        params: sendParms,
      },
    );
  }
  getStatistics() {
    return this.httpClient.get(this.baseUrl + 'api/statistics/statistics-users-problems');
  }
}
