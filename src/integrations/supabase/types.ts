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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      pp_claims: {
        Row: {
          claimed_at: string
          id: string
          request_id: string
          volunteer_id: string
        }
        Insert: {
          claimed_at?: string
          id?: string
          request_id: string
          volunteer_id: string
        }
        Update: {
          claimed_at?: string
          id?: string
          request_id?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_claims_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "pp_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pp_claims_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "pp_users"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_events: {
        Row: {
          actor_id: string | null
          at: string
          id: string
          label: string
          request_id: string
        }
        Insert: {
          actor_id?: string | null
          at?: string
          id?: string
          label: string
          request_id: string
        }
        Update: {
          actor_id?: string | null
          at?: string
          id?: string
          label?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "pp_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_messages: {
        Row: {
          id: string
          request_id: string
          sender_id: string
          sent_at: string
          text: string
        }
        Insert: {
          id?: string
          request_id: string
          sender_id: string
          sent_at?: string
          text: string
        }
        Update: {
          id?: string
          request_id?: string
          sender_id?: string
          sent_at?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "pp_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pp_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "pp_users"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          request_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          request_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          request_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "pp_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pp_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "pp_users"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          request_id: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          request_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          request_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "pp_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pp_reports_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "pp_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_requests: {
        Row: {
          block: string
          category: string
          completed_at: string | null
          confirmed_at: string | null
          confirmed_by_requester: boolean
          created_at: string
          deadline: string | null
          department: string
          description: string
          id: string
          number: number
          priority: string
          requester_id: string
          status: string
        }
        Insert: {
          block: string
          category: string
          completed_at?: string | null
          confirmed_at?: string | null
          confirmed_by_requester?: boolean
          created_at?: string
          deadline?: string | null
          department: string
          description: string
          id?: string
          number?: never
          priority: string
          requester_id: string
          status?: string
        }
        Update: {
          block?: string
          category?: string
          completed_at?: string | null
          confirmed_at?: string | null
          confirmed_by_requester?: boolean
          created_at?: string
          deadline?: string | null
          department?: string
          description?: string
          id?: string
          number?: never
          priority?: string
          requester_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pp_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "pp_users"
            referencedColumns: ["id"]
          },
        ]
      }
      pp_settings: {
        Row: {
          id: number
          public_leaderboard: boolean
        }
        Insert: {
          id: number
          public_leaderboard?: boolean
        }
        Update: {
          id?: number
          public_leaderboard?: boolean
        }
        Relationships: []
      }
      pp_users: {
        Row: {
          approved: boolean
          availability: string
          block: string | null
          department: string
          id: string
          identity_status: string
          interests: string[]
          name: string
          role: string
        }
        Insert: {
          approved?: boolean
          availability?: string
          block?: string | null
          department: string
          id: string
          identity_status?: string
          interests?: string[]
          name: string
          role: string
        }
        Update: {
          approved?: boolean
          availability?: string
          block?: string | null
          department?: string
          id?: string
          identity_status?: string
          interests?: string[]
          name?: string
          role?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_initials: string
          created_at: string
          daily_rewards: number
          id: string
          joined_mission_ids: string[]
          name: string
          points: number
          streak: number
          updated_at: string
          weekly_missions: number
        }
        Insert: {
          avatar_initials?: string
          created_at?: string
          daily_rewards?: number
          id: string
          joined_mission_ids?: string[]
          name?: string
          points?: number
          streak?: number
          updated_at?: string
          weekly_missions?: number
        }
        Update: {
          avatar_initials?: string
          created_at?: string
          daily_rewards?: number
          id?: string
          joined_mission_ids?: string[]
          name?: string
          points?: number
          streak?: number
          updated_at?: string
          weekly_missions?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_mission: {
        Args: { p_mission_id: string; p_points: number }
        Returns: {
          avatar_initials: string
          created_at: string
          daily_rewards: number
          id: string
          joined_mission_ids: string[]
          name: string
          points: number
          streak: number
          updated_at: string
          weekly_missions: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      pp_act: {
        Args: { p_action: string; p_actor: string; p_request: string }
        Returns: undefined
      }
      pp_claim: {
        Args: { p_actor: string; p_request: string }
        Returns: undefined
      }
      pp_create_request: {
        Args: {
          p_ack: boolean
          p_actor: string
          p_block: string
          p_category: string
          p_deadline: string
          p_description: string
          p_priority: string
        }
        Returns: string
      }
      pp_expire_overdue: { Args: never; Returns: undefined }
      pp_make_admin: {
        Args: { p_department: string; p_name: string; p_user: string }
        Returns: undefined
      }
      pp_mark_read: { Args: { p_actor: string }; Returns: undefined }
      pp_notify: {
        Args: {
          p_msg: string
          p_request: string
          p_type: string
          p_user: string
        }
        Returns: undefined
      }
      pp_notify_admins: {
        Args: { p_msg: string; p_request: string; p_type: string }
        Returns: undefined
      }
      pp_onboard: {
        Args: { p_department: string; p_name: string; p_role: string }
        Returns: undefined
      }
      pp_report: {
        Args: { p_actor: string; p_reason: string; p_request: string }
        Returns: undefined
      }
      pp_reset_demo: { Args: never; Returns: undefined }
      pp_review_report: {
        Args: { p_actor: string; p_report: string }
        Returns: undefined
      }
      pp_role: { Args: { p_actor: string }; Returns: string }
      pp_send_message: {
        Args: { p_actor: string; p_request: string; p_text: string }
        Returns: undefined
      }
      pp_set_approved: {
        Args: { p_actor: string; p_approved: boolean; p_user: string }
        Returns: undefined
      }
      pp_set_leaderboard: {
        Args: { p_actor: string; p_public: boolean }
        Returns: undefined
      }
      pp_snapshot: { Args: { p_actor: string }; Returns: Json }
      pp_update_volunteer: {
        Args: { p_actor: string; p_availability: string; p_interests: string[] }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
