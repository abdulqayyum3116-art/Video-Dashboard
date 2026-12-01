export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      videos: {
        Row: {
          id: string;
          editor: "Hamza" | "Nabeel" | "Admin";
          topic: string;
          drive_url: string;
          captions_url: string | null;
          thumbnail_url: string | null;
          facebook_instagram_status: boolean;
          facebook_instagram_published_at: string | null;
          youtube_status: boolean;
          youtube_published_at: string | null;
          linkedin_status: boolean;
          linkedin_codesquad_status: boolean;
          linkedin_published_at: string | null;
          linkedin_codesquad_published_at: string | null;
          threads_status: boolean;
          threads_published_at: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          editor: "Hamza" | "Nabeel" | "Admin";
          topic: string;
          drive_url: string;
          captions_url?: string | null;
          thumbnail_url?: string | null;
          facebook_instagram_status?: boolean;
          facebook_instagram_published_at?: string | null;
          youtube_status?: boolean;
          youtube_published_at?: string | null;
          linkedin_status?: boolean;
          linkedin_codesquad_status?: boolean;
          linkedin_published_at?: string | null;
          linkedin_codesquad_published_at?: string | null;
          threads_status?: boolean;
          threads_published_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          editor?: "Hamza" | "Nabeel" | "Admin";
          topic?: string;
          drive_url?: string;
          captions_url?: string | null;
          thumbnail_url?: string | null;
          facebook_instagram_status?: boolean;
          facebook_instagram_published_at?: string | null;
          youtube_status?: boolean;
          youtube_published_at?: string | null;
          linkedin_status?: boolean;
          linkedin_codesquad_status?: boolean;
          linkedin_published_at?: string | null;
          linkedin_codesquad_published_at?: string | null;
          threads_status?: boolean;
          threads_published_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
