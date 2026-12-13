import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environment/environment.development';
import {
  ProblemDto,
  SubmissionDto,
  SubmitRequest,
  SubmitResponse,
  VERDICTS,
} from '../../shared/models/problemdetails';
import { Observable, switchMap, take, takeWhile, timer } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProblemService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getProblem(id: number): Observable<ProblemDto> {
    return this.http.get<ProblemDto>(`${this.baseUrl}api/problem/get-problem/${id}`);
  }

  submit(body: SubmitRequest): Observable<SubmitResponse> {
    return this.http.post<SubmitResponse>(`${this.baseUrl}api/submission/add-submission`, body);
  }

  getSubmission(id: number): Observable<SubmissionDto> {
    return this.http.get<SubmissionDto>(`${this.baseUrl}api/submission/get-submission/${id}`);
  }

  /** asks every second until the verdict is final (max ~40s) */
  waitForVerdict(id: number): Observable<SubmissionDto> {
    return timer(400, 1000).pipe(
      switchMap(() => this.getSubmission(id)),
      takeWhile((s) => VERDICTS[s.verdict]?.tone === 'pending', true),
      take(40),
    );
  }
}
