import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environment/environment.development';
import { ProblemQuery, ProblemsPageDto, toProblemParams } from '../../shared/models/problem';
import { RoadmapDto, TrackDto } from '../../shared/models/practise';

@Injectable({
  providedIn: 'root',
})
export class PracticeService {
  private httpClient = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  getProblems(parms: ProblemQuery) {
    return this.httpClient.get<ProblemsPageDto>(this.baseUrl + 'api/problem/get-problems', {
      params: new HttpParams({ fromObject: toProblemParams(parms) }),
    });
  }
  getMyRoadmap(planId: number) {
    let httpPrams = new HttpParams();
    return this.httpClient.get<RoadmapDto>(this.baseUrl + 'api/plan/get-plan/' + planId);
  }
  getAllTracks() {
    return this.httpClient.get<TrackDto[]>(this.baseUrl + 'api/plan/get-all-plans');
  }
  changeOrAssignRoadmap(palnId: number) {
    return this.httpClient.put(this.baseUrl + 'api/plan/assign-new-plan-to-user/' + palnId, null);
  }
}
