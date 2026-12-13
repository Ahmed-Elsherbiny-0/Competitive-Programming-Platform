export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string; // fixed spelling
  lastName: string;
  pictureUrl: string | null;
  planId: number | null;
}
