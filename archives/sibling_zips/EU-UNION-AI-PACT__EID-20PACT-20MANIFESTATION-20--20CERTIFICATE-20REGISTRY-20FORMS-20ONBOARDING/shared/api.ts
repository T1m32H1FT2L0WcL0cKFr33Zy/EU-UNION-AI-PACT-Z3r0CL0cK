export interface DemoResponse {
  message: string;
}

export interface Page {
  id: string;
  url: string;
  title: string;
  description?: string;
  keywords: string[];
  addedAt: string;
  connectionKey?: string;
}

export interface BacklinkConnection {
  fromPageId: string;
  toPageId: string;
  createdAt: string;
  resonanceScore: number;
}

export interface AddPageRequest {
  url: string;
  title: string;
  description?: string;
  keywords: string[];
}

export interface AddPageResponse {
  page: Page;
  newConnections: BacklinkConnection[];
  message: string;
}

export interface GetPagesResponse {
  pages: Page[];
  connections: BacklinkConnection[];
  totalResonance: number;
}

export interface GenerateBacklinksResponse {
  connections: BacklinkConnection[];
  resonanceBoost: number;
  message: string;
}
