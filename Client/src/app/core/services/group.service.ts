import { inject, Injectable } from '@angular/core';
import {
  AddMemberRequest,
  AddProblemsRequest,
  CreateGroupRequest,
  GroupDto,
  GroupMemberDto,
  GroupProblemDto,
  GroupQuery,
  GroupSubmissionDto,
  JoinRequestDto,
  Paged,
  PickerProblemDto,
} from '../../shared/models/group';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environment/environment.development';

@Injectable({
  providedIn: 'root',
})
export class GroupService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  getGroups(q: GroupQuery): Observable<Paged<GroupDto>> {
    let params = new HttpParams().set('pageIndex', q.pageIndex).set('pageSize', q.pageSize);
    if (q.search?.trim()) params = params.set('search', q.search.trim());
    const url = q.mine
      ? `${this.baseUrl}api/group/get-my-groups`
      : `${this.baseUrl}api/group/get-groups`;
    return this.http.get<Paged<GroupDto>>(url, { params });
  }
  createGroup(body: CreateGroupRequest): Observable<{ id?: number } | null> {
    return this.http.post<{ id?: number } | null>(`${this.baseUrl}api/group/create-group`, body);
  }
  getRequestedIds(): Observable<number[]> {
    return this.http.get<number[]>(`${this.baseUrl}api/group/requested-groups`);
  }

  getGroup(id: number): Observable<GroupDto> {
    return this.http.get<GroupDto>(`${this.baseUrl}api/group/get-group/${id}`);
  }
  getProblems(id: number): Observable<GroupProblemDto[]> {
    return this.http.get<GroupProblemDto[]>(`${this.baseUrl}api/group/get-group-problems/${id}`);
  }
  getMembers(id: number): Observable<GroupMemberDto[]> {
    return this.http.get<GroupMemberDto[]>(`${this.baseUrl}api/group/get-members/${id}`);
  }
  getSubmissions(
    groupId: number,
    pageIndex: number,
    pageSize: number,
  ): Observable<Paged<GroupSubmissionDto>> {
    const params = new HttpParams()
      .set('groupId', groupId)
      .set('pageIndex', pageIndex)
      .set('pageSize', pageSize);
    return this.http.get<Paged<GroupSubmissionDto>>(
      `${this.baseUrl}api/group/get-group-submissions`,
      {
        params,
      },
    );
  }
  addProblems(body: AddProblemsRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}api/group/add-porblems-to-group`, body);
  }
  addMember(body: AddMemberRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}api/group/add-member`, body);
  }
  getRequests(id: number): Observable<JoinRequestDto[]> {
    return this.http.get<JoinRequestDto[]>(`${this.baseUrl}api/group/${id}/requests`);
  }

  /** POST /api/group/{id}/requests/{userId}/approve  (GUESS) */
  approveRequest(id: number, userId: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}api/group/${id}/requests/${userId}/approve`, {});
  }
  rejectRequest(id: number, userId: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}api/group/${id}/requests/${userId}`);
  }

  searchProblems(
    search: string,
    pageIndex: number,
    pageSize: number,
  ): Observable<Paged<PickerProblemDto>> {
    let params = new HttpParams().set('pageIndex', pageIndex).set('pageSize', pageSize);
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<Paged<PickerProblemDto>>(`${this.baseUrl}api/problem/get-problems`, {
      params,
    });
  }
  /** POST /api/group/join/{id} */
  join(id: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}api/group/join-group-request/${id}`, {});
  }
}
