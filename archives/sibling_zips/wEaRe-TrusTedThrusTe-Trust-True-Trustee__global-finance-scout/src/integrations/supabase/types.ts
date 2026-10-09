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
      audit_history: {
        Row: {
          changed_fields: Json | null
          created_at: string
          entity_id: string
          id: string
          new_score: number
          previous_score: number | null
        }
        Insert: {
          changed_fields?: Json | null
          created_at?: string
          entity_id: string
          id?: string
          new_score: number
          previous_score?: number | null
        }
        Update: {
          changed_fields?: Json | null
          created_at?: string
          entity_id?: string
          id?: string
          new_score?: number
          previous_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_history_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      entities: {
        Row: {
          audit_score: number
          c_level: Json
          contact_email: string | null
          country: string
          country_code: string | null
          created_at: string
          dev_portal_url: string | null
          external_id: string | null
          has_iso: boolean
          id: string
          is_nis2_compliant: boolean
          iso_standards: string[]
          last_synced_at: string | null
          last_validated_at: string | null
          lei: string | null
          lei_status: string | null
          license_types: string[]
          name: string
          notes: string | null
          partner_portal_url: string | null
          regulator: string | null
          settlement_partners: string[]
          source_register: string | null
          sources: string[]
          status: Database["public"]["Enums"]["research_status"]
          type: Database["public"]["Enums"]["entity_type"]
          updated_at: string
          website: string | null
        }
        Insert: {
          audit_score?: number
          c_level?: Json
          contact_email?: string | null
          country: string
          country_code?: string | null
          created_at?: string
          dev_portal_url?: string | null
          external_id?: string | null
          has_iso?: boolean
          id?: string
          is_nis2_compliant?: boolean
          iso_standards?: string[]
          last_synced_at?: string | null
          last_validated_at?: string | null
          lei?: string | null
          lei_status?: string | null
          license_types?: string[]
          name: string
          notes?: string | null
          partner_portal_url?: string | null
          regulator?: string | null
          settlement_partners?: string[]
          source_register?: string | null
          sources?: string[]
          status?: Database["public"]["Enums"]["research_status"]
          type: Database["public"]["Enums"]["entity_type"]
          updated_at?: string
          website?: string | null
        }
        Update: {
          audit_score?: number
          c_level?: Json
          contact_email?: string | null
          country?: string
          country_code?: string | null
          created_at?: string
          dev_portal_url?: string | null
          external_id?: string | null
          has_iso?: boolean
          id?: string
          is_nis2_compliant?: boolean
          iso_standards?: string[]
          last_synced_at?: string | null
          last_validated_at?: string | null
          lei?: string | null
          lei_status?: string | null
          license_types?: string[]
          name?: string
          notes?: string | null
          partner_portal_url?: string | null
          regulator?: string | null
          settlement_partners?: string[]
          source_register?: string | null
          sources?: string[]
          status?: Database["public"]["Enums"]["research_status"]
          type?: Database["public"]["Enums"]["entity_type"]
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      esma_sync_log: {
        Row: {
          error: string | null
          finished_at: string | null
          id: string
          inserted_count: number | null
          source_url: string | null
          started_at: string
          status: string
          total_records: number | null
          updated_count: number | null
        }
        Insert: {
          error?: string | null
          finished_at?: string | null
          id?: string
          inserted_count?: number | null
          source_url?: string | null
          started_at?: string
          status?: string
          total_records?: number | null
          updated_count?: number | null
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          id?: string
          inserted_count?: number | null
          source_url?: string | null
          started_at?: string
          status?: string
          total_records?: number | null
          updated_count?: number | null
        }
        Relationships: []
      }
      iso_certificates: {
        Row: {
          certificate_id: string | null
          created_at: string
          entity_id: string
          expires_at: string | null
          id: string
          issued_at: string | null
          issuer: string | null
          scope: string | null
          source_url: string | null
          standard: string
          updated_at: string
        }
        Insert: {
          certificate_id?: string | null
          created_at?: string
          entity_id: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          scope?: string | null
          source_url?: string | null
          standard: string
          updated_at?: string
        }
        Update: {
          certificate_id?: string | null
          created_at?: string
          entity_id?: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          scope?: string | null
          source_url?: string | null
          standard?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "iso_certificates_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      licenses: {
        Row: {
          created_at: string
          entity_id: string
          expires_at: string | null
          id: string
          issued_at: string | null
          issuing_authority: string
          jurisdiction: string | null
          license_number: string | null
          license_type: string
          source_url: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          entity_id: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuing_authority: string
          jurisdiction?: string | null
          license_number?: string | null
          license_type: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuing_authority?: string
          jurisdiction?: string | null
          license_number?: string | null
          license_type?: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "licenses_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      subsidiaries: {
        Row: {
          country: string | null
          created_at: string
          entity_id: string
          id: string
          lei: string | null
          name: string
          role: string | null
          source_url: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          entity_id: string
          id?: string
          lei?: string | null
          name: string
          role?: string | null
          source_url?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          entity_id?: string
          id?: string
          lei?: string | null
          name?: string
          role?: string | null
          source_url?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subsidiaries_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_audit_score: {
        Args: {
          _has_iso: boolean
          _is_nis2: boolean
          _lei: string
          _license_types: string[]
        }
        Returns: number
      }
    }
    Enums: {
      entity_type: "central_bank" | "exchange" | "crypto_marketplace"
      research_status:
        | "seed"
        | "pending"
        | "researching"
        | "validated"
        | "failed"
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
      entity_type: ["central_bank", "exchange", "crypto_marketplace"],
      research_status: [
        "seed",
        "pending",
        "researching",
        "validated",
        "failed",
      ],
    },
  },
} as const
