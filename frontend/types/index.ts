export interface Intake {
  [key: string]: string;
}
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}
export interface Client extends Intake {
  id: string;
  name: string;
}
export interface Evidence {
  id: string;
  client: string;
  audit: string;
  source: string;
  tool: string;
  asset: string;
  observation: string;
  data: string;
  time: string;
  type: string;
  synthetic: true;
}
export interface Finding {
  id: string;
  client: string;
  audit: string;
  sources: string[];
  originals: string[];
  code: string;
  title: string;
  description: string;
  asset: string;
  evidence: Evidence[];
  severity: number;
  impact: number;
  alignment: number;
  outcome: number;
  effort: number;
  confidence: number;
  action: string;
  department: string;
  score: number;
  priority: string;
  time: string;
  synthetic: true;
  review: string;
}
export interface Task {
  name: string;
  status: string;
  progress: number;
  logs: string[];
  elapsed: number;
  retry: number;
  results: Finding[];
}
export interface Plan {
  version: number;
  instructions: Record<string, string>;
  time: string;
  approved?: string;
  by?: string;
}
export interface Message {
  q: string;
  answer: string;
  refs: string[];
  time: string;
}
export interface Report {
  version: number;
  time: string;
  status: string;
  findings: Finding[];
  coverage: string[];
  messages: Message[];
}
export interface Audit {
  id: string;
  c: Client;
  plans: Plan[];
  tasks: Task[];
  status: string;
  date: string;
  reports: Report[];
  events: string[];
  mode: string;
  start?: number;
  end?: number;
}
export interface DB {
  clients: Client[];
  audits: Audit[];
  draft?: Intake;
  step: number;
  manual: number;
  assisted: number;
}
export interface Specialist {
  tool: string;
  focus: string;
  inspect: (client: Client) => Sample[];
}
export type Sample = [
  string,
  string,
  string,
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  string,
];
export interface Planner {
  generate: (c: Client) => Plan;
}
