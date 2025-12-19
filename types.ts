
export interface Entity {
  value: string;
  confidence: number;
}

export interface ExtractionResult {
  person: Entity[];
  organizations: Entity[];
  locations: Entity[];
  dates: Entity[];
  email: Entity[];
  phone: Entity[];
  skills: Entity[];
}

export interface ParseHistoryItem {
  id: string;
  timestamp: number;
  fileName?: string;
  textSnippet: string;
  result: ExtractionResult;
}

export enum ExtractionStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
