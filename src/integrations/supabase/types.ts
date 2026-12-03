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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          ends_on: string
          id: string
          is_current: boolean
          name: string
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          ends_on: string
          id?: string
          is_current?: boolean
          name: string
          starts_on: string
        }
        Update: {
          ends_on?: string
          id?: string
          is_current?: boolean
          name?: string
          starts_on?: string
        }
        Relationships: []
      }
      achievements: {
        Row: {
          achieved_on: string | null
          achiever_name: string | null
          description: string | null
          id: string
          image_url: string | null
          is_published: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          achieved_on?: string | null
          achiever_name?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          achieved_on?: string | null
          achiever_name?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      admission_enquiries: {
        Row: {
          created_at: string
          email: string | null
          grade_applying: string | null
          id: string
          message: string | null
          parent_name: string
          phone: string
          status: string
          student_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          grade_applying?: string | null
          id?: string
          message?: string | null
          parent_name: string
          phone: string
          status?: string
          student_name: string
        }
        Update: {
          created_at?: string
          email?: string | null
          grade_applying?: string | null
          id?: string
          message?: string | null
          parent_name?: string
          phone?: string
          status?: string
          student_name?: string
        }
        Relationships: []
      }
      attendance_records: {
        Row: {
          attendance_date: string
          created_at: string
          id: string
          note: string | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          created_at?: string
          id?: string
          note?: string | null
          status: string
          student_id: string
        }
        Update: {
          attendance_date?: string
          created_at?: string
          id?: string
          note?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          id: string
          level: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          level?: number
          name: string
        }
        Update: {
          id?: string
          level?: number
          name?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string | null
          status: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          message: string
          name: string
          phone?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      downloads: {
        Row: {
          category: string
          download_count: number
          file_url: string | null
          id: string
          is_published: boolean
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          download_count?: number
          file_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string
          title: string
        }
        Update: {
          category?: string
          download_count?: number
          file_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string
          cover_url: string | null
          description: string | null
          ends_at: string | null
          id: string
          is_published: boolean
          starts_at: string
          title: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_url?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_published?: boolean
          starts_at?: string
          title: string
          venue?: string | null
        }
        Update: {
          category?: string
          cover_url?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_published?: boolean
          starts_at?: string
          title?: string
          venue?: string | null
        }
        Relationships: []
      }
      exams: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          is_published: boolean
          name: string
          start_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_published?: boolean
          name: string
          start_date?: string | null
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_published?: boolean
          name?: string
          start_date?: string | null
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          id: string
          note: string | null
          spent_on: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          id?: string
          note?: string | null
          spent_on?: string
          title: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          id?: string
          note?: string | null
          spent_on?: string
          title?: string
        }
        Relationships: []
      }
      facilities: {
        Row: {
          description: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_published: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      faculty_public: {
        Row: {
          bio: string | null
          department: string | null
          designation: string | null
          full_name: string
          id: string
          is_published: boolean
          photo_url: string | null
          qualification: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          department?: string | null
          designation?: string | null
          full_name: string
          id?: string
          is_published?: boolean
          photo_url?: string | null
          qualification?: string | null
          sort_order?: number
        }
        Update: {
          bio?: string | null
          department?: string | null
          designation?: string | null
          full_name?: string
          id?: string
          is_published?: boolean
          photo_url?: string | null
          qualification?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      fee_dues: {
        Row: {
          amount: number
          created_at: string
          due_on: string
          id: string
          status: string
          student_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_on: string
          id?: string
          status?: string
          student_id: string
          title: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_on?: string
          id?: string
          status?: string
          student_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_dues_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          amount: number
          created_at: string
          fee_due_id: string | null
          id: string
          method: string
          note: string | null
          paid_on: string
          receipt_no: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          fee_due_id?: string | null
          id?: string
          method?: string
          note?: string | null
          paid_on?: string
          receipt_no?: string
          student_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          fee_due_id?: string | null
          id?: string
          method?: string
          note?: string | null
          paid_on?: string
          receipt_no?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_fee_due_id_fkey"
            columns: ["fee_due_id"]
            isOneToOne: false
            referencedRelation: "fee_dues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_structures: {
        Row: {
          amount: number
          class_id: string | null
          created_at: string
          frequency: string
          id: string
          is_active: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          class_id?: string | null
          created_at?: string
          frequency?: string
          id?: string
          is_active?: boolean
          title: string
        }
        Update: {
          amount?: number
          class_id?: string | null
          created_at?: string
          frequency?: string
          id?: string
          is_active?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_structures_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_albums: {
        Row: {
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          title: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          title?: string
        }
        Relationships: []
      }
      gallery_images: {
        Row: {
          album_id: string | null
          caption: string | null
          id: string
          image_url: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          album_id?: string | null
          caption?: string | null
          id?: string
          image_url: string
          sort_order?: number
        }
        Update: {
          album_id?: string | null
          caption?: string | null
          id?: string
          image_url?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "gallery_images_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "gallery_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_slides: {
        Row: {
          created_at: string
          cta_label: string | null
          cta_link: string | null
          id: string
          image_url: string | null
          is_published: boolean
          sort_order: number
          subtitle: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_label?: string | null
          cta_link?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          created_at?: string
          cta_label?: string | null
          cta_link?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      marks: {
        Row: {
          created_at: string
          exam_id: string
          id: string
          marks_obtained: number | null
          max_marks: number
          student_id: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_id: string
          id?: string
          marks_obtained?: number | null
          max_marks?: number
          student_id: string
          subject: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          id?: string
          marks_obtained?: number | null
          max_marks?: number
          student_id?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "marks_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marks_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      news_posts: {
        Row: {
          body: string | null
          cover_url: string | null
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          cover_url?: string | null
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string
          title: string
        }
        Update: {
          body?: string | null
          cover_url?: string | null
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      notices: {
        Row: {
          body: string | null
          category: string
          created_at: string
          file_url: string | null
          id: string
          is_pinned: boolean
          is_published: boolean
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          category?: string
          created_at?: string
          file_url?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string
          title: string
        }
        Update: {
          body?: string | null
          category?: string
          created_at?: string
          file_url?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          module: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          module: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          module?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          designation: string | null
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          last_login_at: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          designation?: string | null
          email?: string | null
          full_name?: string
          id: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          designation?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          description: string | null
          grade_range: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_published: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          grade_range?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          description?: string | null
          grade_range?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          id: string
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          permission_id: string
          role_id: string
        }
        Update: {
          id?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          is_system: boolean
          name: string
          portal: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name: string
          portal?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name?: string
          portal?: string
        }
        Relationships: []
      }
      sections: {
        Row: {
          capacity: number
          class_id: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          class_id: string
          id?: string
          name: string
        }
        Update: {
          capacity?: number
          class_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about_short: string | null
          address: string | null
          affiliation: string | null
          alt_phone: string | null
          email: string | null
          established_year: number | null
          favicon_url: string | null
          id: string
          logo_url: string | null
          map_embed_url: string | null
          phone: string | null
          principal_message: string | null
          principal_name: string | null
          principal_photo_url: string | null
          school_name: string
          tagline: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          about_short?: string | null
          address?: string | null
          affiliation?: string | null
          alt_phone?: string | null
          email?: string | null
          established_year?: number | null
          favicon_url?: string | null
          id?: string
          logo_url?: string | null
          map_embed_url?: string | null
          phone?: string | null
          principal_message?: string | null
          principal_name?: string | null
          principal_photo_url?: string | null
          school_name?: string
          tagline?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          about_short?: string | null
          address?: string | null
          affiliation?: string | null
          alt_phone?: string | null
          email?: string | null
          established_year?: number | null
          favicon_url?: string | null
          id?: string
          logo_url?: string | null
          map_embed_url?: string | null
          phone?: string | null
          principal_message?: string | null
          principal_name?: string | null
          principal_photo_url?: string | null
          school_name?: string
          tagline?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      site_stats: {
        Row: {
          icon: string | null
          id: string
          is_published: boolean
          label: string
          sort_order: number
          value: string
        }
        ComputedFields: never
        Insert: {
          icon?: string | null
          id?: string
          is_published?: boolean
          label: string
          sort_order?: number
          value: string
        }
        Update: {
          icon?: string | null
          id?: string
          is_published?: boolean
          label?: string
          sort_order?: number
          value?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          address: string | null
          admission_no: string
          admitted_on: string
          class_id: string | null
          created_at: string
          dob: string | null
          full_name: string
          gender: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          photo_url: string | null
          roll_no: number | null
          section_id: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admission_no: string
          admitted_on?: string
          class_id?: string | null
          created_at?: string
          dob?: string | null
          full_name: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          photo_url?: string | null
          roll_no?: number | null
          section_id?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          admission_no?: string
          admitted_on?: string
          class_id?: string | null
          created_at?: string
          dob?: string | null
          full_name?: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          photo_url?: string | null
          roll_no?: number | null
          section_id?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          created_at: string
          department: string | null
          designation: string | null
          email: string | null
          employee_no: string
          full_name: string
          id: string
          joined_on: string | null
          phone: string | null
          photo_url: string | null
          qualification: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_no: string
          full_name: string
          id?: string
          joined_on?: string | null
          phone?: string | null
          photo_url?: string | null
          qualification?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          designation?: string | null
          email?: string | null
          employee_no?: string
          full_name?: string
          id?: string
          joined_on?: string | null
          phone?: string | null
          photo_url?: string | null
          qualification?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author_name: string
          author_role: string | null
          avatar_url: string | null
          id: string
          is_published: boolean
          quote: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          author_name: string
          author_role?: string | null
          avatar_url?: string | null
          id?: string
          is_published?: boolean
          quote: string
          sort_order?: number
        }
        Update: {
          author_name?: string
          author_role?: string | null
          avatar_url?: string | null
          id?: string
          is_published?: boolean
          quote?: string
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_first_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_any_role: { Args: { _user_id: string }; Returns: boolean }
      has_permission: {
        Args: { _permission_code: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: { _role_code: string; _user_id: string }
        Returns: boolean
      }
      is_staff_admin: { Args: { _user_id: string }; Returns: boolean }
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
