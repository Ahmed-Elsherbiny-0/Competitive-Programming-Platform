import { inject, Injectable } from '@angular/core';
import { environment } from '../../environment/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';
import { expand, Observable, reduce } from 'rxjs';
import { TopicDto, TopicsPageDto, VoteTestDto } from '../../shared/models/topic';

@Injectable({
  providedIn: 'root',
})
export class TopicService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  getTopicNames(planId: number) {
    return this.http.get<string[]>(`${this.baseUrl}api/topic/get-topics-names-only/${planId}`);
  }

  /** full topics (markdown content + tests), paged. CHANGE the param names if your API uses others. */
  getTopics(planId: number, pageIndex = 1, pageSize = 50) {
    const params = new HttpParams()
      .set('planId', planId)
      .set('pageIndex', pageIndex)
      .set('pageSize', pageSize);
    return this.http.get<TopicsPageDto>(`${this.baseUrl}api/topic/get-topics`, { params });
  }

  /** save the picked answers of a test. CHANGE the url to your real endpoint. */
  voteTest(body: VoteTestDto) {
    return this.http.post(`${this.baseUrl}api/votes/add-vote`, body);
  }
}
