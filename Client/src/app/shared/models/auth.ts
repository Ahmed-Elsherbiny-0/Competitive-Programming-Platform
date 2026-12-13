import { User } from './user';

export type LoginRequest = {
  email: string;
  password: string;
};
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
}
export interface LoginResponse {
  id: string;
  email: string;
  fristName: string;
  lastName: string;
  username: string;
  pictureUrl: string | null;
  picturePublicId: string | null;
  token: string;
  expiresIn: number;
  refreshToken: string;
  refreshTokenExpiration: string;
  planId: number | null;
}
export interface Session {
  user: User;
  token: string;
  expiresAt: number; // timestamp in ms
  refreshToken: string;
  refreshTokenExpiration: string;
}
