export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          created_at: string
          event_type: string
          id: string
          message: string
          node_id: string | null
          owner_id: string
          severity: Database["public"]["Enums"]["log_severity"]
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          message: string
          node_id?: string | null
          owner_id: string
          severity?: Database["public"]["Enums"]["log_severity"]
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          message?: string
          node_id?: string | null
          owner_id?: string
          severity?: Database["public"]["Enums"]["log_severity"]
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      node_metrics: {
        Row: {
          captured_at: string
          cpu_pct: number | null
          gpu_pct: number | null
          id: string
          mem_pct: number | null
          node_id: string
          raw_json: Json | null
          storage_pct: number | null
          throughput_mbps: number | null
        }
        Insert: {
          captured_at?: string
          cpu_pct?: number | null
          gpu_pct?: number | null
          id?: string
          mem_pct?: number | null
          node_id: string
          raw_json?: Json | null
          storage_pct?: number | null
          throughput_mbps?: number | null
        }
        Update: {
          captured_at?: string
          cpu_pct?: number | null
          gpu_pct?: number | null
          id?: string
          mem_pct?: number | null
          node_id?: string
          raw_json?: Json | null
          storage_pct?: number | null
          throughput_mbps?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "node_metrics_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      nodes: {
        Row: {
          auth_token_encrypted: string | null
          cpu_cores: number | null
          created_at: string
          endpoint_url: string
          gpu_count: number | null
          id: string
          last_error: string | null
          last_seen_at: string | null
          latitude: number | null
          longitude: number | null
          mem_gb: number | null
          name: string
          node_type: string | null
          owner_id: string
          region: string | null
          status: Database["public"]["Enums"]["node_status"]
          storage_gb: number | null
        }
        Insert: {
          auth_token_encrypted?: string | null
          cpu_cores?: number | null
          created_at?: string
          endpoint_url: string
          gpu_count?: number | null
          id?: string
          last_error?: string | null
          last_seen_at?: string | null
          latitude?: number | null
          longitude?: number | null
          mem_gb?: number | null
          name: string
          node_type?: string | null
          owner_id: string
          region?: string | null
          status?: Database["public"]["Enums"]["node_status"]
          storage_gb?: number | null
        }
        Update: {
          auth_token_encrypted?: string | null
          cpu_cores?: number | null
          created_at?: string
          endpoint_url?: string
          gpu_count?: number | null
          id?: string
          last_error?: string | null
          last_seen_at?: string | null
          latitude?: number | null
          longitude?: number | null
          mem_gb?: number | null
          name?: string
          node_type?: string | null
          owner_id?: string
          region?: string | null
          status?: Database["public"]["Enums"]["node_status"]
          storage_gb?: number | null
        }
        Relationships: []
      }
      peace_events: {
        Row: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["peace_event_kind"]
          message: string
          node_id: string | null
          owner_id: string
          payload: Json | null
          severity: Database["public"]["Enums"]["log_severity"]
        }
        Insert: {
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["peace_event_kind"]
          message: string
          node_id?: string | null
          owner_id: string
          payload?: Json | null
          severity?: Database["public"]["Enums"]["log_severity"]
        }
        Update: {
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["peace_event_kind"]
          message?: string
          node_id?: string | null
          owner_id?: string
          payload?: Json | null
          severity?: Database["public"]["Enums"]["log_severity"]
        }
        Relationships: [
          {
            foreignKeyName: "peace_events_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      peerings: {
        Row: {
          created_at: string
          id: string
          last_error: string | null
          last_latency_ms: number | null
          last_tested_at: string | null
          owner_id: string
          source_node_id: string
          target_node_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_error?: string | null
          last_latency_ms?: number | null
          last_tested_at?: string | null
          owner_id: string
          source_node_id: string
          target_node_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_error?: string | null
          last_latency_ms?: number | null
          last_tested_at?: string | null
          owner_id?: string
          source_node_id?: string
          target_node_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "peerings_source_node_id_fkey"
            columns: ["source_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peerings_target_node_id_fkey"
            columns: ["target_node_id"]
            isOneToOne: false
            referencedRelation: "nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          callsign: string | null
          created_at: string
          id: string
        }
        Insert: {
          avatar_url?: string | null
          callsign?: string | null
          created_at?: string
          id: string
        }
        Update: {
          avatar_url?: string | null
          callsign?: string | null
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wish_archive: {
        Row: {
          archetype: Database["public"]["Enums"]["wish_archetype"]
          content: string
          created_at: string
          fulfilled_at: string | null
          id: string
          intensity: number
          owner_id: string
          status: Database["public"]["Enums"]["wish_status"]
          title: string
        }
        Insert: {
          archetype?: Database["public"]["Enums"]["wish_archetype"]
          content: string
          created_at?: string
          fulfilled_at?: string | null
          id?: string
          intensity?: number
          owner_id: string
          status?: Database["public"]["Enums"]["wish_status"]
          title: string
        }
        Update: {
          archetype?: Database["public"]["Enums"]["wish_archetype"]
          content?: string
          created_at?: string
          fulfilled_at?: string | null
          id?: string
          intensity?: number
          owner_id?: string
          status?: Database["public"]["Enums"]["wish_status"]
          title?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "operator"
      log_severity: "info" | "warning" | "error" | "success"
      node_status: "online" | "offline" | "degraded" | "unknown"
      peace_event_kind:
        | "anomaly"
        | "protection"
        | "peace_pulse"
        | "threshold_breach"
        | "node_recovered"
      wish_archetype:
        | "sumerian"
        | "polynesian"
        | "yoruba"
        | "inca"
        | "shinto"
        | "nordic"
        | "egyptian"
        | "other"
      wish_status: "manifesting" | "active" | "fulfilled" | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "operator"],
      log_severity: ["info", "warning", "error", "success"],
      node_status: ["online", "offline", "degraded", "unknown"],
      peace_event_kind: [
        "anomaly",
        "protection",
        "peace_pulse",
        "threshold_breach",
        "node_recovered",
      ],
      wish_archetype: [
        "sumerian",
        "polynesian",
        "yoruba",
        "inca",
        "shinto",
        "nordic",
        "egyptian",
        "other",
      ],
      wish_status: ["manifesting", "active", "fulfilled", "archived"],
    },
  },
} as const
