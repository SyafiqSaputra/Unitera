
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "api": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_staff_invites":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"begin_staff_invite":
{ Args: { "p_email": string,"p_event_id": string,"p_key": string,"p_role": string }; Returns: Json
                           },
"create_event":
{ Args: { "p_data": Json }; Returns: Json
                           },
"finish_staff_invite":
{ Args: { "p_event_id": string,"p_invite_id": string,"p_key": string,"p_sent": boolean }; Returns: boolean
                           },
"get_event_registration":
{ Args: { "p_event_id": string,"p_registration_id": string }; Returns: Json
                           },
"get_judge_schedule":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_my_account":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"get_my_registration":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_my_schedule":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_my_team":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_my_ticket":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_public_event":
{ Args: { "p_slug"?: string }; Returns: Json
                           },
"get_public_schedule":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_schedule_planning":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"get_team_planning":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"list_admin_events":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"list_event_registrations":
{ Args: { "p_department"?: string,"p_event_id": string,"p_limit"?: number,"p_offset"?: number,"p_search"?: string,"p_status"?: string }; Returns: Json
                           },
"list_staff":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"lock_teams":
{ Args: { "p_event_id": string,"p_version": number }; Returns: boolean
                           },
"process_registration_review":
{ Args: { "p_action": string,"p_eligibility"?: boolean,"p_event_id": string,"p_key": string,"p_reason"?: string,"p_registration_id": string,"p_version": number }; Returns: Json
                           },
"publish_schedule":
{ Args: { "p_event_id": string,"p_team_version": number,"p_version": number }; Returns: boolean
                           },
"publish_teams":
{ Args: { "p_event_id": string,"p_pool_version": string,"p_version": number }; Returns: boolean
                           },
"revoke_staff_invite":
{ Args: { "p_event_id": string,"p_invite_id": string }; Returns: boolean
                           },
"save_event":
{ Args: { "p_data": Json,"p_event_id": string,"p_version": number }; Returns: Json
                           },
"save_missions":
{ Args: { "p_event_id": string,"p_missions": Json,"p_version": number }; Returns: boolean
                           },
"save_schedule":
{ Args: { "p_event_id": string,"p_sessions": Json,"p_team_version": number,"p_transition": number,"p_version": number }; Returns: number
                           },
"save_teams":
{ Args: { "p_confirm_replace"?: boolean,"p_event_id": string,"p_max_size": number,"p_method": string,"p_mode": string,"p_pool_version": string,"p_reason"?: string,"p_seed": string,"p_teams": Json,"p_version": number }; Returns: Json
                           },
"set_review_cutoff":
{ Args: { "p_cutoff": string,"p_event_id": string,"p_version": number }; Returns: boolean
                           },
"submit_registration":
{ Args: { "p_data": Json,"p_event_id": string,"p_request_key": string }; Returns: Json
                           },
"transition_event":
{ Args: { "p_action": string,"p_event_id": string,"p_version": number }; Returns: Json
                           },
"update_my_contact":
{ Args: { "p_event_id": string,"p_phone": string,"p_version": number,"p_work_area": string }; Returns: Json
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "api">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "api": {
          Enums: {
            
          }
        }
} as const
