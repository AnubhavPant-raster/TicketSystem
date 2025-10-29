export class Ticket {
  id: number;
  title: string;
  description: string;
  status: string;

  constructor(id: number = 0, title: string = '', description: string = '', status: string = 'PENDING') {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
  }
}
