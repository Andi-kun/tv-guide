/**
 * EPG API - re-exports from mock (mock/epg.ts is not modified).
 * Types are defined here for use in the app; mock uses start/end (ms).
 */
export type Program = {
  programId: number;
  title: string;
  start: number;
  end: number;
};

export type EPGData = Record<string, Program[]>;

export { fetchEpg } from '../../mock/epg';
