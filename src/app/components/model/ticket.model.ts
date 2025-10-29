export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  engineerId?: number;
  engineerName?: string;
  engineerRemarks?: string;
  organization?: string;
  createdAt: Date | null;
  submittedAt?: Date | null;
  username?: string;
  userMobNo?: string;
  department?:string;
}
