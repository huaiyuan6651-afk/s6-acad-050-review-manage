// 学院评价管理页类型定义（工单 2083）
// 遵循统一技术约定：业务表字段含 id(UUID)/org_id/site_id/created_at/created_by/updated_at/deleted_at

export type ReviewStatus = 'published' | 'hidden' | 'pending' | 'rejected';

export type HideReason = 'personal_info' | 'ad' | 'attack' | 'irrelevant' | 'other';

/** 学院回复，回复内容不超过 300 字 */
export interface AcademyReply {
  content: string;
  replied_by: string;
  replied_by_name: string;
  replied_at: string;
  updated_at: string | null;
}

export interface ReviewHideInfo {
  reason: HideReason;
  note: string;
  by_name: string;
  at: string;
}

export interface ReviewScores {
  content: number;
  practice: number;
  atmosphere: number;
}

export interface Review {
  id: string;
  org_id: string;
  site_id: string;
  course_id: string;
  course_name: string;
  session_id: string;
  session_name: string;
  teacher_id: string;
  teacher_name: string;
  reviewer_id: string;
  reviewer_name: string;
  is_anonymous: boolean;
  overall: number;
  scores: ReviewScores;
  preset_tags: string[];
  content: string;
  status: ReviewStatus;
  hide: ReviewHideInfo | null;
  reply: AcademyReply | null;
  submitted_at: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CourseOption {
  id: string;
  name: string;
}

export interface SessionOption {
  id: string;
  name: string;
  course_id: string;
}

export interface TeacherOption {
  id: string;
  name: string;
}

export type HasTextFilter = 'all' | 'with_text' | 'without_text';

export interface ListParams {
  course_id: string;
  session_id: string;
  teacher_id: string;
  min_rating: number | null;
  max_rating: number | null;
  status: ReviewStatus | 'all';
  has_text: HasTextFilter;
  date_from: string;
  date_to: string;
}

/** 顶部统计：当前筛选范围内的评价数、均分与 1–5 星分布（下标 0 对应 1 星） */
export interface StatsSummary {
  total: number;
  avg: number;
  distribution: number[];
}
