// Hand-maintained against 202612260001_hybrid_saves.sql; not generated from a live project.
export type {
  CloudSnapshot,
  CommitRequest,
  CommitResult,
  CloudSavePort,
} from "@zte/shared";
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];
export type SaveRow = {
  user_id: string;
  slot: string;
  revision: number;
  schema_version: number;
  state: Json;
  updated_at: string;
};
export type Database = {
  public: {
    Tables: {
      game_saves: {
        Row: SaveRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      save_versions: {
        Row: SaveRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      commit_game_save: {
        Args: {
          p_slot: string;
          p_expected_revision: number;
          p_operation_id: string;
          p_state: Json;
        };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
