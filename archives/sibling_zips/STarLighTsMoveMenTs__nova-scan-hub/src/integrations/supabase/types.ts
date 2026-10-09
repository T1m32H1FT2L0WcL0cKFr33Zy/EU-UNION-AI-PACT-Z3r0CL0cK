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
      categories: {
        Row: {
          created_at: string
          description: string | null
          group_id: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          group_id?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          group_id?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      crawl_runs: {
        Row: {
          finished_at: string | null
          id: string
          message: string | null
          sources_failed: number
          sources_ok: number
          sources_total: number
          started_at: string
          status: string
          tools_discovered: number
        }
        Insert: {
          finished_at?: string | null
          id?: string
          message?: string | null
          sources_failed?: number
          sources_ok?: number
          sources_total?: number
          started_at?: string
          status?: string
          tools_discovered?: number
        }
        Update: {
          finished_at?: string | null
          id?: string
          message?: string | null
          sources_failed?: number
          sources_ok?: number
          sources_total?: number
          started_at?: string
          status?: string
          tools_discovered?: number
        }
        Relationships: []
      }
      groups: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      install_recipes: {
        Row: {
          command: string | null
          created_at: string
          file_extension: string
          id: string
          install_type: Database["public"]["Enums"]["install_type"]
          notes: string | null
          script: string | null
          sort_order: number
          title: string
          tool_id: string
          validated: boolean
          validation_message: string | null
        }
        Insert: {
          command?: string | null
          created_at?: string
          file_extension?: string
          id?: string
          install_type: Database["public"]["Enums"]["install_type"]
          notes?: string | null
          script?: string | null
          sort_order?: number
          title: string
          tool_id: string
          validated?: boolean
          validation_message?: string | null
        }
        Update: {
          command?: string | null
          created_at?: string
          file_extension?: string
          id?: string
          install_type?: Database["public"]["Enums"]["install_type"]
          notes?: string | null
          script?: string | null
          sort_order?: number
          title?: string
          tool_id?: string
          validated?: boolean
          validation_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "install_recipes_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["id"]
          },
        ]
      }
      news_items: {
        Row: {
          created_at: string
          id: string
          published_at: string | null
          source_id: string
          summary: string | null
          title: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          published_at?: string | null
          source_id: string
          summary?: string | null
          title: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          published_at?: string | null
          source_id?: string
          summary?: string | null
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      rankings: {
        Row: {
          created_at: string
          id: string
          rank_position: number
          ranked_on: string
          source_id: string
          tool_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          rank_position: number
          ranked_on?: string
          source_id: string
          tool_id: string
        }
        Update: {
          created_at?: string
          id?: string
          rank_position?: number
          ranked_on?: string
          source_id?: string
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rankings_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rankings_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["id"]
          },
        ]
      }
      source_themes: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      sources: {
        Row: {
          authority_score: number
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          last_crawled_at: string | null
          name: string
          news_url: string | null
          portal_type: Database["public"]["Enums"]["portal_type"]
          slot_no: number | null
          slug: string
          theme_id: string | null
          url: string
        }
        Insert: {
          authority_score?: number
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          last_crawled_at?: string | null
          name: string
          news_url?: string | null
          portal_type?: Database["public"]["Enums"]["portal_type"]
          slot_no?: number | null
          slug: string
          theme_id?: string | null
          url: string
        }
        Update: {
          authority_score?: number
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          last_crawled_at?: string | null
          name?: string
          news_url?: string | null
          portal_type?: Database["public"]["Enums"]["portal_type"]
          slot_no?: number | null
          slug?: string
          theme_id?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "sources_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "source_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          category_id: string | null
          composite_score: number
          created_at: string
          description: string | null
          docker_image: string | null
          global_rank: number | null
          group_id: string | null
          helm_chart: string | null
          homepage: string | null
          id: string
          is_open_source: boolean
          license: string | null
          logo_url: string | null
          name: string
          repo_url: string | null
          slug: string
          tagline: string | null
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          composite_score?: number
          created_at?: string
          description?: string | null
          docker_image?: string | null
          global_rank?: number | null
          group_id?: string | null
          helm_chart?: string | null
          homepage?: string | null
          id?: string
          is_open_source?: boolean
          license?: string | null
          logo_url?: string | null
          name: string
          repo_url?: string | null
          slug: string
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          composite_score?: number
          created_at?: string
          description?: string | null
          docker_image?: string | null
          global_rank?: number | null
          group_id?: string | null
          helm_chart?: string | null
          homepage?: string | null
          id?: string
          is_open_source?: boolean
          license?: string | null
          logo_url?: string | null
          name?: string
          repo_url?: string | null
          slug?: string
          tagline?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tools_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tools_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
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
      app_role: "admin" | "user"
      install_type:
        | "docker"
        | "docker_compose"
        | "kubernetes"
        | "helm"
        | "git"
        | "npm"
        | "pip"
        | "shell"
      portal_type:
        | "ranking"
        | "benchmark"
        | "leaderboard"
        | "archive"
        | "devhub"
        | "directory"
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
      app_role: ["admin", "user"],
      install_type: [
        "docker",
        "docker_compose",
        "kubernetes",
        "helm",
        "git",
        "npm",
        "pip",
        "shell",
      ],
      portal_type: [
        "ranking",
        "benchmark",
        "leaderboard",
        "archive",
        "devhub",
        "directory",
      ],
    },
  },
} as const
