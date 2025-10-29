export interface User {
    id: number;
    username: string;
    email: string;
    active:boolean,
    role: 'USER' | 'ENGINEER';
}
  