export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string;
          description: string;
          icon: string;
          id: string;
          metric: string;
          name: string;
          slug: string;
          sort_order: number;
          threshold: number;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description: string;
          icon?: string;
          id?: string;
          metric: string;
          name: string;
          slug: string;
          sort_order?: number;
          threshold: number;
          xp_reward?: number;
        };
        Update: {
          created_at?: string;
          description?: string;
          icon?: string;
          id?: string;
          metric?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
          threshold?: number;
          xp_reward?: number;
        };
        Relationships: [];
      };
      activity_events: {
        Row: {
          created_at: string;
          href: string | null;
          id: number;
          kind: string;
          meta: NonNullable<Json>;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          href?: string | null;
          id?: never;
          kind: string;
          meta?: NonNullable<Json>;
          title: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          href?: string | null;
          id?: never;
          kind?: string;
          meta?: NonNullable<Json>;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activity_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_conversations: {
        Row: {
          created_at: string;
          id: string;
          lesson_id: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          lesson_id?: string | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lesson_id?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_conversations_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_conversations_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_messages: {
        Row: {
          content: string;
          conversation_id: string;
          created_at: string;
          id: number;
          role: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          conversation_id: string;
          created_at?: string;
          id?: never;
          role: string;
          user_id: string;
        };
        Update: {
          content?: string;
          conversation_id?: string;
          created_at?: string;
          id?: never;
          role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "ai_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_usage: {
        Row: {
          day: string;
          requests: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          requests?: number;
          user_id: string;
        };
        Update: {
          day?: string;
          requests?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_usage_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      announcements: {
        Row: {
          body: string;
          created_at: string;
          ends_at: string | null;
          href: string | null;
          id: string;
          is_published: boolean;
          starts_at: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          ends_at?: string | null;
          href?: string | null;
          id?: string;
          is_published?: boolean;
          starts_at?: string;
          title: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          ends_at?: string | null;
          href?: string | null;
          id?: string;
          is_published?: boolean;
          starts_at?: string;
          title?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          details: NonNullable<Json>;
          entity_id: string | null;
          entity_type: string;
          id: number;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          details?: NonNullable<Json>;
          entity_id?: string | null;
          entity_type: string;
          id?: never;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          details?: NonNullable<Json>;
          entity_id?: string | null;
          entity_type?: string;
          id?: never;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      bookmarks: {
        Row: {
          created_at: string;
          entity_id: string;
          entity_type: string;
          id: string;
          list: string;
          note: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          list?: string;
          note?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          list?: string;
          note?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookmarks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      challenge_solves: {
        Row: {
          challenge_id: string;
          solved_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          challenge_id: string;
          solved_at?: string;
          user_id: string;
        };
        Update: {
          challenge_id?: string;
          solved_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "challenge_solves_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "challenge_solves_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      challenges: {
        Row: {
          created_at: string;
          difficulty: Database["public"]["Enums"]["difficulty"];
          engine: Database["public"]["Enums"]["challenge_engine"];
          id: string;
          is_published: boolean;
          payload: NonNullable<Json>;
          slug: string;
          sort_order: number;
          subject_id: string | null;
          title: string;
          topics: string[];
          updated_at: string;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          engine: Database["public"]["Enums"]["challenge_engine"];
          id?: string;
          is_published?: boolean;
          payload: NonNullable<Json>;
          slug: string;
          sort_order?: number;
          subject_id?: string | null;
          title: string;
          topics?: string[];
          updated_at?: string;
          xp_reward?: number;
        };
        Update: {
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          engine?: Database["public"]["Enums"]["challenge_engine"];
          id?: string;
          is_published?: boolean;
          payload?: NonNullable<Json>;
          slug?: string;
          sort_order?: number;
          subject_id?: string | null;
          title?: string;
          topics?: string[];
          updated_at?: string;
          xp_reward?: number;
        };
        Relationships: [
          {
            foreignKeyName: "challenges_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      courses: {
        Row: {
          created_at: string;
          description: string;
          estimated_minutes: number;
          id: string;
          is_pro: boolean;
          is_published: boolean;
          level: Database["public"]["Enums"]["skill_level"];
          slug: string;
          sort_order: number;
          subject_id: string;
          summary: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string;
          estimated_minutes?: number;
          id?: string;
          is_pro?: boolean;
          is_published?: boolean;
          level: Database["public"]["Enums"]["skill_level"];
          slug: string;
          sort_order?: number;
          subject_id: string;
          summary?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          estimated_minutes?: number;
          id?: string;
          is_pro?: boolean;
          is_published?: boolean;
          level?: Database["public"]["Enums"]["skill_level"];
          slug?: string;
          sort_order?: number;
          subject_id?: string;
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "courses_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          completed_at: string | null;
          course_id: string;
          enrolled_at: string;
          last_accessed_at: string;
          last_lesson_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          course_id: string;
          enrolled_at?: string;
          last_accessed_at?: string;
          last_lesson_id?: string | null;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          course_id?: string;
          enrolled_at?: string;
          last_accessed_at?: string;
          last_lesson_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_last_lesson_id_fkey";
            columns: ["last_lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          completed_at: string | null;
          lesson_id: string;
          started_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          lesson_id: string;
          started_at?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          lesson_id?: string;
          started_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          content: NonNullable<Json>;
          created_at: string;
          estimated_minutes: number;
          id: string;
          is_published: boolean;
          module_id: string;
          slug: string;
          sort_order: number;
          summary: string;
          title: string;
          updated_at: string;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          content?: NonNullable<Json>;
          created_at?: string;
          estimated_minutes?: number;
          id?: string;
          is_published?: boolean;
          module_id: string;
          slug: string;
          sort_order?: number;
          summary?: string;
          title: string;
          updated_at?: string;
          xp_reward?: number;
        };
        Update: {
          content?: NonNullable<Json>;
          created_at?: string;
          estimated_minutes?: number;
          id?: string;
          is_published?: boolean;
          module_id?: string;
          slug?: string;
          sort_order?: number;
          summary?: string;
          title?: string;
          updated_at?: string;
          xp_reward?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      modules: {
        Row: {
          course_id: string;
          created_at: string;
          id: string;
          is_published: boolean;
          slug: string;
          sort_order: number;
          summary: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          slug: string;
          sort_order?: number;
          summary?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          slug?: string;
          sort_order?: number;
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          current_streak: number;
          daily_goal_xp: number;
          display_name: string;
          id: string;
          is_suspended: boolean;
          last_active_date: string | null;
          leaderboard_opt_in: boolean;
          longest_streak: number;
          plan: Database["public"]["Enums"]["plan_tier"];
          role: Database["public"]["Enums"]["app_role"];
          timezone: string;
          updated_at: string;
          username: string | null;
          weekly_goal_lessons: number;
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          current_streak?: number;
          daily_goal_xp?: number;
          display_name?: string;
          id: string;
          is_suspended?: boolean;
          last_active_date?: string | null;
          leaderboard_opt_in?: boolean;
          longest_streak?: number;
          plan?: Database["public"]["Enums"]["plan_tier"];
          role?: Database["public"]["Enums"]["app_role"];
          timezone?: string;
          updated_at?: string;
          username?: string | null;
          weekly_goal_lessons?: number;
          xp?: number;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          current_streak?: number;
          daily_goal_xp?: number;
          display_name?: string;
          id?: string;
          is_suspended?: boolean;
          last_active_date?: string | null;
          leaderboard_opt_in?: boolean;
          longest_streak?: number;
          plan?: Database["public"]["Enums"]["plan_tier"];
          role?: Database["public"]["Enums"]["app_role"];
          timezone?: string;
          updated_at?: string;
          username?: string | null;
          weekly_goal_lessons?: number;
          xp?: number;
        };
        Relationships: [];
      };
      question_options: {
        Row: {
          id: string;
          is_correct: boolean;
          label: string;
          question_id: string;
          rationale: string | null;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          is_correct?: boolean;
          label: string;
          question_id: string;
          rationale?: string | null;
          sort_order?: number;
        };
        Update: {
          id?: string;
          is_correct?: boolean;
          label?: string;
          question_id?: string;
          rationale?: string | null;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "question_options_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          code: string | null;
          code_language: string | null;
          context: string | null;
          created_at: string;
          difficulty: Database["public"]["Enums"]["difficulty"];
          explanation: string;
          id: string;
          is_published: boolean;
          lesson_id: string | null;
          prompt: string;
          subject_id: string;
          topic: string;
          type: Database["public"]["Enums"]["question_type"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          code?: string | null;
          code_language?: string | null;
          context?: string | null;
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          explanation?: string;
          id?: string;
          is_published?: boolean;
          lesson_id?: string | null;
          prompt: string;
          subject_id: string;
          topic: string;
          type?: Database["public"]["Enums"]["question_type"];
          updated_at?: string;
        };
        Update: {
          code?: string | null;
          code_language?: string | null;
          context?: string | null;
          created_at?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          explanation?: string;
          id?: string;
          is_published?: boolean;
          lesson_id?: string | null;
          prompt?: string;
          subject_id?: string;
          topic?: string;
          type?: Database["public"]["Enums"]["question_type"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempt_answers: {
        Row: {
          answered_at: string;
          attempt_id: string;
          is_correct: boolean | null;
          locked: boolean;
          points_awarded: number;
          question_id: string;
          selected_option_ids: string[];
        };
        ComputedFields: never;
        Insert: {
          answered_at?: string;
          attempt_id: string;
          is_correct?: boolean | null;
          locked?: boolean;
          points_awarded?: number;
          question_id: string;
          selected_option_ids?: string[];
        };
        Update: {
          answered_at?: string;
          attempt_id?: string;
          is_correct?: boolean | null;
          locked?: boolean;
          points_awarded?: number;
          question_id?: string;
          selected_option_ids?: string[];
        };
        Relationships: [
          {
            foreignKeyName: "quiz_attempt_answers_attempt_id_fkey";
            columns: ["attempt_id"];
            isOneToOne: false;
            referencedRelation: "quiz_attempts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempt_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          accuracy: number | null;
          deadline_at: string | null;
          id: string;
          max_score: number | null;
          passed: boolean | null;
          question_order: string[];
          quiz_id: string;
          score: number | null;
          started_at: string;
          submitted_at: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          accuracy?: number | null;
          deadline_at?: string | null;
          id?: string;
          max_score?: number | null;
          passed?: boolean | null;
          question_order: string[];
          quiz_id: string;
          score?: number | null;
          started_at?: string;
          submitted_at?: string | null;
          user_id: string;
        };
        Update: {
          accuracy?: number | null;
          deadline_at?: string | null;
          id?: string;
          max_score?: number | null;
          passed?: boolean | null;
          question_order?: string[];
          quiz_id?: string;
          score?: number | null;
          started_at?: string;
          submitted_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_questions: {
        Row: {
          points: number;
          question_id: string;
          quiz_id: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          points?: number;
          question_id: string;
          quiz_id: string;
          sort_order?: number;
        };
        Update: {
          points?: number;
          question_id?: string;
          quiz_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_questions_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
        ];
      };
      quizzes: {
        Row: {
          course_id: string | null;
          created_at: string;
          description: string;
          difficulty: Database["public"]["Enums"]["difficulty"];
          feedback_mode: Database["public"]["Enums"]["feedback_mode"];
          id: string;
          is_published: boolean;
          kind: Database["public"]["Enums"]["quiz_kind"];
          lesson_id: string | null;
          module_id: string | null;
          pass_percent: number;
          question_count: number;
          shuffle_questions: boolean;
          slug: string;
          sort_order: number;
          subject_id: string;
          time_limit_seconds: number | null;
          title: string;
          updated_at: string;
          xp_reward: number;
        };
        ComputedFields: never;
        Insert: {
          course_id?: string | null;
          created_at?: string;
          description?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          feedback_mode?: Database["public"]["Enums"]["feedback_mode"];
          id?: string;
          is_published?: boolean;
          kind?: Database["public"]["Enums"]["quiz_kind"];
          lesson_id?: string | null;
          module_id?: string | null;
          pass_percent?: number;
          question_count?: number;
          shuffle_questions?: boolean;
          slug: string;
          sort_order?: number;
          subject_id: string;
          time_limit_seconds?: number | null;
          title: string;
          updated_at?: string;
          xp_reward?: number;
        };
        Update: {
          course_id?: string | null;
          created_at?: string;
          description?: string;
          difficulty?: Database["public"]["Enums"]["difficulty"];
          feedback_mode?: Database["public"]["Enums"]["feedback_mode"];
          id?: string;
          is_published?: boolean;
          kind?: Database["public"]["Enums"]["quiz_kind"];
          lesson_id?: string | null;
          module_id?: string | null;
          pass_percent?: number;
          question_count?: number;
          shuffle_questions?: boolean;
          slug?: string;
          sort_order?: number;
          subject_id?: string;
          time_limit_seconds?: number | null;
          title?: string;
          updated_at?: string;
          xp_reward?: number;
        };
        Relationships: [
          {
            foreignKeyName: "quizzes_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quizzes_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quizzes_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quizzes_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      resources: {
        Row: {
          created_at: string;
          description: string;
          file_type: string | null;
          id: string;
          is_published: boolean;
          kind: string;
          meta: NonNullable<Json>;
          size_bytes: number | null;
          slug: string;
          storage_path: string | null;
          subject_id: string | null;
          title: string;
          updated_at: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string;
          file_type?: string | null;
          id?: string;
          is_published?: boolean;
          kind?: string;
          meta?: NonNullable<Json>;
          size_bytes?: number | null;
          slug: string;
          storage_path?: string | null;
          subject_id?: string | null;
          title: string;
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string;
          file_type?: string | null;
          id?: string;
          is_published?: boolean;
          kind?: string;
          meta?: NonNullable<Json>;
          size_bytes?: number | null;
          slug?: string;
          storage_path?: string | null;
          subject_id?: string | null;
          title?: string;
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "resources_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      subjects: {
        Row: {
          accent: string;
          created_at: string;
          description: string;
          icon: string;
          id: string;
          is_published: boolean;
          name: string;
          slug: string;
          sort_order: number;
          tagline: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          accent?: string;
          created_at?: string;
          description?: string;
          icon?: string;
          id?: string;
          is_published?: boolean;
          name: string;
          slug: string;
          sort_order?: number;
          tagline?: string;
          updated_at?: string;
        };
        Update: {
          accent?: string;
          created_at?: string;
          description?: string;
          icon?: string;
          id?: string;
          is_published?: boolean;
          name?: string;
          slug?: string;
          sort_order?: number;
          tagline?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_achievements: {
        Row: {
          achievement_id: string;
          earned_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          achievement_id: string;
          earned_at?: string;
          user_id: string;
        };
        Update: {
          achievement_id?: string;
          earned_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      xp_events: {
        Row: {
          amount: number;
          created_at: string;
          id: number;
          source_id: string;
          source_type: string;
          subject_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: never;
          source_id: string;
          source_type: string;
          subject_id?: string | null;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: never;
          source_id?: string;
          source_type?: string;
          subject_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "xp_events_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "xp_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      _attempt_result: { Args: { p_attempt_id: string }; Returns: Json };
      _award_xp: {
        Args: {
          p_amount: number;
          p_source_id: string;
          p_source_type: string;
          p_subject?: string;
          p_user: string;
        };
        Returns: number;
      };
      _complete_lesson: {
        Args: { p_lesson_id: string; uid: string };
        Returns: Json;
      };
      _evaluate_achievements: { Args: { p_user: string }; Returns: Json };
      _grade: {
        Args: { p_question_id: string; p_selected: string[] };
        Returns: boolean;
      };
      _log_activity: {
        Args: {
          p_href: string;
          p_kind: string;
          p_meta?: Json;
          p_title: string;
          p_user: string;
        };
        Returns: undefined;
      };
      _question_feedback: {
        Args: { p_question_id: string; p_selected: string[] };
        Returns: Json;
      };
      _quiz_question_payload: {
        Args: { p_question_ids: string[] };
        Returns: Json;
      };
      _require_user: { Args: Record<PropertyKey, never>; Returns: string };
      _touch_streak: { Args: { p_user: string }; Returns: undefined };
      _user_metrics: { Args: { p_user: string }; Returns: Json };
      admin_update_user: {
        Args: {
          p_role?: Database["public"]["Enums"]["app_role"];
          p_suspended?: boolean;
          p_user_id: string;
        };
        Returns: undefined;
      };
      answer_question: {
        Args: {
          p_attempt_id: string;
          p_option_ids: string[];
          p_question_id: string;
        };
        Returns: Json;
      };
      complete_lesson: { Args: { p_lesson_id: string }; Returns: Json };
      consume_ai_quota: { Args: Record<PropertyKey, never>; Returns: Json };
      current_role_is: {
        Args: { roles: Database["public"]["Enums"]["app_role"][] };
        Returns: boolean;
      };
      get_ai_quota: { Args: Record<PropertyKey, never>; Returns: Json };
      get_attempt_result: { Args: { p_attempt_id: string }; Returns: Json };
      get_leaderboard: {
        Args: { p_limit?: number; p_period?: string };
        Returns: {
          avatar_url: string;
          display_name: string;
          is_me: boolean;
          rank: number;
          user_id: string;
          xp: number;
        }[];
      };
      get_learning_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      get_my_metrics: { Args: Record<PropertyKey, never>; Returns: Json };
      get_subject_xp: {
        Args: Record<PropertyKey, never>;
        Returns: {
          subject_id: string;
          xp: number;
        }[];
      };
      get_topic_performance: {
        Args: Record<PropertyKey, never>;
        Returns: {
          accuracy: number;
          correct: number;
          lesson_id: string;
          subject_id: string;
          subject_name: string;
          subject_slug: string;
          topic: string;
          total: number;
        }[];
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      record_challenge_solve: {
        Args: { p_challenge_id: string };
        Returns: Json;
      };
      start_quiz_attempt: {
        Args: { p_force_new?: boolean; p_quiz_id: string };
        Returns: Json;
      };
      submit_quiz_attempt: { Args: { p_attempt_id: string }; Returns: Json };
      track_lesson_visit: { Args: { p_lesson_id: string }; Returns: undefined };
      write_audit_log: {
        Args: {
          p_action: string;
          p_details?: Json;
          p_entity_id: string;
          p_entity_type: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: "learner" | "editor" | "admin";
      challenge_engine: "sql" | "excel" | "python" | "powerbi";
      difficulty: "easy" | "medium" | "hard";
      feedback_mode: "instant" | "end";
      plan_tier: "free" | "pro";
      question_type:
        | "single"
        | "multiple"
        | "true_false"
        | "scenario"
        | "output_prediction"
        | "code_interpretation"
        | "business_case";
      quiz_kind: "topic" | "chapter" | "final" | "practice" | "interview";
      skill_level: "beginner" | "intermediate" | "advanced";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["learner", "editor", "admin"],
      challenge_engine: ["sql", "excel", "python", "powerbi"],
      difficulty: ["easy", "medium", "hard"],
      feedback_mode: ["instant", "end"],
      plan_tier: ["free", "pro"],
      question_type: [
        "single",
        "multiple",
        "true_false",
        "scenario",
        "output_prediction",
        "code_interpretation",
        "business_case",
      ],
      quiz_kind: ["topic", "chapter", "final", "practice", "interview"],
      skill_level: ["beginner", "intermediate", "advanced"],
    },
  },
} as const;
