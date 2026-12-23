export type Fit = "strong" | "good" | "possible";

export type Neighbour = {
  id: string;
  name: string;
  role: string;
  bio: string;
  skills: string[];
  interests: string[];
  services: string[];
  resources: string[];
  area: string;
  walkMins: number;
  availability: string;
  weekend: boolean;
};

export type PostKind = "request" | "offer" | "activity" | "collab";

export type CommunityPost = {
  id: string;
  kind: PostKind;
  title: string;
  body: string;
  authorId: string;
  area: string;
  when: string;
  crewQuery?: string;
};

export type AccountKind = "personal" | "professional";

export type MeProfile = {
  name: string;
  area: string;
  bio: string;
  skills: string[];
  interests: string[];
  services: string[];
  resources: string[];
  openToRequests: boolean;
  showSkills: boolean;
  showOffers: boolean;
  visibleInSearch: boolean;
  accountKind: AccountKind;
  practice: string;
  hours: string;
  acceptingClients: boolean;
};

export type ConnectionState = "outgoing" | "incoming" | "connected";

export type ChatMessage = {
  id: string;
  from: "me" | "them";
  text: string;
  at: number;
  label?: string;
};

export type AiMatch = {
  id: string;
  why: string;
  fit: Fit;
};

export type AiCrew = {
  title: string;
  why: string;
  members: { id: string; part: string }[];
};

export type AiExplanation = {
  summary: string;
  refinements: string[];
  matches: AiMatch[];
  crew: AiCrew | null;
};

export type AiResult =
  | { ok: true; explanation: AiExplanation }
  | { ok: false; error: string };
