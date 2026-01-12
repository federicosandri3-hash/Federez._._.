
export interface MovieInfo {
  id: string;
  title: string;
  year: string;
  director: string;
  genre: string;
  summary: string;
  actors: string[];
  confidence: number;
  timestamp: number;
  sceneTitle?: string;
  sceneSummary?: string;
  sceneMoment?: string;
}

export enum AppState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  RESULT = 'RESULT',
  HISTORY = 'HISTORY',
  ERROR = 'ERROR'
}
