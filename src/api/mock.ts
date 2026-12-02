// 学院评价管理 mock 数据与接口桩（工单 2083）
// 全部数据为虚构测试数据，不含任何真实个人信息或企业信息。
// 正式环境对接点（README 有详细说明）：
//   S2-IAM  -> GET /iam/v1/session/current  获取当前员工身份与数据范围
//   学院服务 -> GET/POST /academy/v1/reviews 系列接口（本文件中各函数一一对应）
import type {
  AcademyReply,
  CourseOption,
  HideReason,
  ListParams,
  Review,
  ReviewStatus,
  SessionOption,
  StatsSummary,
  TeacherOption,
} from '../types';

export const HIDE_REASON_OPTIONS: { value: HideReason; label: string }[] = [
  { value: 'personal_info', label: '含个人信息' },
  { value: 'ad', label: '广告' },
  { value: 'attack', label: '人身攻击' },
  { value: 'irrelevant', label: '与课程无关' },
  { value: 'other', label: '其他' },
];

export const HIDE_REASON_LABELS: Record<HideReason, string> = {
  personal_info: '含个人信息',
  ad: '广告',
  attack: '人身攻击',
  irrelevant: '与课程无关',
  other: '其他',
};

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  published: '展示中',
  hidden: '已隐藏',
  pending: '待审核',
  rejected: '已驳回',
};

export const COURSES: CourseOption[] = [
  { id: 'course-01', name: '产业资源对接实战营' },
  { id: 'course-02', name: '会员企业增长方法课' },
  { id: 'course-03', name: '园区路演辅导工作坊' },
  { id: 'course-04', name: '私域客户运营训练营' },
  { id: 'course-05', name: '跨境供应链实务课' },
];

export const SESSIONS: SessionOption[] = [
  { id: 'session-01', name: '2026年9月班', course_id: 'course-01' },
  { id: 'session-02', name: '2026年11月班', course_id: 'course-01' },
  { id: 'session-03', name: '2026年8月班', course_id: 'course-02' },
  { id: 'session-04', name: '2026年9月班', course_id: 'course-03' },
  { id: 'session-05', name: '2026年10月班', course_id: 'course-04' },
  { id: 'session-06', name: '2026年11月班', course_id: 'course-05' },
];

export const TEACHERS: TeacherOption[] = [
  { id: 'teacher-01', name: '陈砚舟' },
  { id: 'teacher-02', name: '林望舒' },
  { id: 'teacher-03', name: '周敬堂' },
  { id: 'teacher-04', name: '吴雁秋' },
  { id: 'teacher-05', name: '顾清则' },
];

const PRESET_PHRASES = [
  '干货很多',
  '节奏紧凑',
  '案例实用',
  '讲师专业',
  '互动充分',
  '收获很大',
  '组织有序',
  '时间偏短',
];

const COMMENTS = [
  '课程结构清晰，对接资源的路径讲得很具体，回去就能用。',
  '讲师把招商话术拆得很细，现场演练收获大。',
  '案例都是园区真实场景，参考价值高。',
  '节奏偏快，后半段有点跟不上，希望加一场答疑。',
  '增长模型讲得透，配套模板很实用。',
  '互动环节设计得好，同学之间交换了不少资源线索。',
  '路演逐字稿打磨环节超预期，导师点评一针见血。',
  '时间太短了，供应链合规部分只讲了皮毛。',
  '内容对初创企业很友好，工具清单直接可用。',
  '私域 SOP 讲得系统，分组实操很有代入感。',
  '希望增加行业细分案例，整体已经很满意。',
  '讲师控场能力强，问答环节价值高。',
  '课期安排在周末很贴心，场地也舒服。',
  '案例偏传统行业，互联网企业可借鉴的略少。',
  '学到了报价分层的方法，正在落地。',
  '干货密度高，笔记记了五页。',
  '对接会的匹配精准度超出预期，认识了两位潜在合作方。',
  '视频回放很及时，方便复习。',
  '部分内容与公开课重复，期待进阶版。',
  '老师很有耐心，逐个点评了我们的方案。',
  '助教跟进及时，资料包整理得很清楚。',
  '综合一般，主要收获是认识同行。',
  '流程说明：近期加我的资源对接群即可获取更多优惠，联系电话 138-0000-0000。',
  '推荐某理财 App，扫码注册返现，全场最低费率。',
  '讲师就是水平差，纯属浪费时间，建议直接换人。',
  '聊聊小区物业费涨价的问题吧，这个更值得关注。',
  '分组讨论时间可以再长一点，其他都好。',
  '内容扎实，唯一建议是案例更新到今年。',
];

const REPLIES = [
  '感谢反馈，答疑专场已排入下期课表，会提前通知您。',
  '感谢认可！资源对接群入口已发送到您的站内信。',
  '感谢建议，进阶版课程正在筹备，敬请期待。',
  '感谢反馈，下期将增加互联网行业专场案例。',
  '感谢认可，配套模板已更新至 2.0 版本，可在资料区下载。',
  '很抱歉这次体验未达预期，供应链合规模块将在下期扩充为半天专场，欢迎再次参加。',
  '感谢建议，下期分组讨论将延长至 40 分钟。',
];

const REVIEWER_NAMES = [
  '陈志远',
  '林晚晴',
  '王一帆',
  '苏子墨',
  '何静姝',
  '罗启铭',
  '郑楚瑶',
  '高明轩',
  '许清和',
  '韩雪宁',
  '方浩然',
  '秦语嫣',
];

const HIDDEN_NOTES = [
  '学员自行要求不再展示。',
  '运营例会复核后处理。',
  '提交时勾选了错误课期，先隐藏待学员修改。',
];

const HIDDEN_REASONS: HideReason[] = ['personal_info', 'ad', 'attack', 'irrelevant', 'other'];

// [课程下标, 课期下标, 讲师下标, 总评分, [内容/实战/氛围], 预设短语下标数组, 文字下标(-1 无), 匿名(0/1), 提交时间, 状态, 回复下标(-1 无)]
// 状态：0 展示中 / 1 已隐藏 / 2 待审核
type Row = [number, number, number, number, [number, number, number], number[], number, 0 | 1, string, 0 | 1 | 2, number];

const ROWS: Row[] = [
  [0, 0, 0, 5, [5, 5, 4], [0, 3, 5], 0, 0, '2026-11-28 10:20', 0, 1],
  [0, 0, 1, 4, [4, 4, 5], [1, 4], 1, 1, '2026-11-27 15:05', 0, -1],
  [1, 2, 2, 5, [5, 4, 5], [0, 5, 6], 2, 0, '2026-11-26 09:12', 0, 1],
  [0, 1, 0, 4, [5, 4, 4], [2, 3], 3, 0, '2026-11-25 20:40', 0, -1],
  [2, 3, 3, 3, [4, 3, 3], [1, 7], 3, 1, '2026-11-24 11:30', 0, 0],
  [3, 4, 4, 5, [5, 5, 5], [0, 2, 3, 5], 5, 0, '2026-11-23 16:45', 0, -1],
  [0, 0, 1, 5, [4, 5, 5], [3, 4], 6, 1, '2026-11-22 19:02', 0, -1],
  [4, 5, 0, 2, [2, 2, 3], [7], 7, 0, '2026-11-21 10:10', 0, 5],
  [1, 2, 2, 4, [4, 4, 4], [0, 6], 8, 0, '2026-11-20 14:55', 0, -1],
  [3, 4, 1, 4, [4, 5, 4], [1, 2, 4], 9, 1, '2026-11-19 18:33', 0, -1],
  [2, 3, 3, 5, [5, 5, 4], [0, 3, 5], 10, 0, '2026-11-18 09:20', 0, -1],
  [0, 1, 0, 4, [4, 4, 3], [1, 6], 10, 0, '2026-11-17 21:08', 0, 3],
  [4, 5, 0, 3, [3, 3, 4], [2, 7], 12, 1, '2026-11-16 13:26', 0, -1],
  [1, 2, 2, 5, [5, 5, 5], [0, 4, 5], 14, 0, '2026-11-15 17:44', 0, 4],
  [3, 4, 4, 5, [5, 4, 5], [0, 2, 6], 16, 0, '2026-11-14 12:01', 0, -1],
  [0, 0, 1, 2, [2, 2, 2], [], 21, 1, '2026-11-13 09:37', 0, -1],
  [2, 3, 3, 4, [4, 4, 5], [3, 4], 9, 0, '2026-11-12 15:19', 0, -1],
  [0, 1, 0, 5, [5, 5, 5], [0, 3, 5], 17, 1, '2026-11-11 10:52', 0, 1],
  [4, 5, 0, 4, [4, 4, 4], [0, 6], 18, 0, '2026-11-10 16:40', 0, -1],
  [1, 2, 2, 3, [3, 3, 3], [1], 19, 0, '2026-11-09 11:14', 0, -1],
  [3, 4, 1, 5, [5, 5, 4], [0, 2, 3], 20, 1, '2026-11-08 20:25', 0, -1],
  [0, 0, 1, 4, [4, 5, 4], [2, 4], 27, 0, '2026-11-07 09:58', 0, -1],
  [2, 3, 3, 5, [5, 4, 5], [0, 3], 6, 0, '2026-11-06 14:31', 0, 1],
  [4, 5, 0, 4, [4, 3, 4], [1, 6], 14, 1, '2026-11-05 18:07', 0, -1],
  [1, 2, 2, 5, [5, 5, 4], [0, 5], 13, 0, '2026-11-04 10:46', 0, 3],
  [3, 4, 4, 4, [4, 4, 3], [1, 2], 26, 0, '2026-11-03 15:22', 0, 6],
  [0, 1, 0, 5, [5, 5, 5], [0, 3, 5, 6], 15, 1, '2026-11-02 12:39', 0, -1],
  [2, 3, 3, 3, [3, 4, 3], [2, 7], 22, 0, '2026-11-01 09:03', 0, -1],
  [4, 5, 0, 4, [4, 4, 5], [0, 4], 8, 0, '2026-10-30 17:15', 0, -1],
  [1, 2, 2, 5, [5, 5, 5], [0, 5], 22, 0, '2026-10-29 11:41', 1, -1],
  [3, 4, 1, 5, [5, 5, 5], [4], 24, 0, '2026-10-28 16:02', 1, -1],
  [2, 3, 3, 1, [1, 1, 1], [], 24, 1, '2026-10-27 10:20', 1, -1],
  [0, 0, 0, 3, [3, 3, 3], [], 25, 0, '2026-10-26 14:48', 1, -1],
  [4, 5, 0, 4, [4, 4, 4], [0], 21, 1, '2026-10-25 09:30', 1, -1],
  [1, 2, 2, 4, [4, 5, 4], [1, 2], 13, 0, '2026-10-24 19:55', 1, -1],
  [0, 1, 1, 5, [5, 4, 5], [0, 3], 15, 0, '2026-10-23 13:12', 1, -1],
  [0, 0, 1, 4, [4, 4, 4], [1, 3], 8, 0, '2026-11-29 09:40', 2, -1],
  [2, 3, 3, 5, [5, 5, 4], [0, 5], 20, 1, '2026-11-29 14:22', 2, -1],
  [3, 4, 4, 3, [3, 3, 4], [7], 27, 0, '2026-11-29 19:05', 2, -1],
  [1, 2, 2, 4, [4, 4, 5], [0, 4], 5, 0, '2026-11-30 10:11', 2, -1],
  [4, 5, 0, 2, [2, 3, 2], [7], 7, 1, '2026-11-30 16:37', 2, -1],
  [0, 1, 0, 5, [5, 5, 5], [0, 2, 3], 16, 0, '2026-12-01 09:18', 2, -1],
  [1, 2, 2, 4, [4, 5, 4], [1, 6], -1, 1, '2026-12-01 15:52', 2, -1],
  [3, 4, 1, 5, [5, 4, 5], [0, 3, 5], 19, 0, '2026-12-01 20:26', 2, -1],
];

const hex = (n: number, width: number) => n.toString(16).padStart(width, '0');

function uuidFor(n: number): string {
  return `3f9c${hex(n, 4)}-7b2a-4d${hex(n, 2)}-8e1f-${hex(n, 12)}`;
}

const ORG_ID = 'org-lumen-space';
const SITE_ID = 'site-hq-park';

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr.replace(' ', 'T') + ':00');
  d.setDate(d.getDate() + days);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildReviews(): Review[] {
  return ROWS.map((row, i) => {
    const [ci, si, ti, overall, detail, presets, textIdx, anon, submittedAt, status, replyIdx] = row;
    const course = COURSES[ci];
    const session = SESSIONS[si];
    const teacher = TEACHERS[ti];
    const reviewer = REVIEWER_NAMES[i % REVIEWER_NAMES.length];
    const isHidden = status === 1;
    const hide = isHidden
      ? {
          reason: HIDDEN_REASONS[i % HIDDEN_REASONS.length],
          note: HIDDEN_NOTES[i % HIDDEN_NOTES.length],
          by_name: '苏晓',
          at: addDays(submittedAt, 1),
        }
      : null;
    const reply: AcademyReply | null =
      !isHidden && status === 0 && replyIdx >= 0
        ? {
            content: REPLIES[replyIdx],
            replied_by: 'staff-07',
            replied_by_name: '苏晓',
            replied_at: addDays(submittedAt, 2),
            updated_at: null,
          }
        : null;
    return {
      id: uuidFor(i + 1),
      org_id: ORG_ID,
      site_id: SITE_ID,
      course_id: course.id,
      course_name: course.name,
      session_id: session.id,
      session_name: session.name,
      teacher_id: teacher.id,
      teacher_name: teacher.name,
      reviewer_id: `user-${hex(i + 1, 4)}`,
      reviewer_name: reviewer,
      is_anonymous: anon === 1,
      overall,
      scores: { content: detail[0], practice: detail[1], atmosphere: detail[2] },
      preset_tags: presets.map((p) => PRESET_PHRASES[p]),
      content: textIdx >= 0 ? COMMENTS[textIdx] : '',
      status: (['published', 'hidden', 'pending'] as ReviewStatus[])[status],
      hide,
      reply,
      submitted_at: submittedAt,
      created_at: submittedAt,
      created_by: `user-${hex(i + 1, 4)}`,
      updated_at: submittedAt,
      deleted_at: null,
    } satisfies Review;
  });
}

let store: Review[] = buildReviews();

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const nowStr = () => {
  const d = new Date();
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** 当前登录员工（对接 S2-IAM 后由 /iam/v1/session/current 返回） */
export const CURRENT_STAFF = { id: 'staff-07', name: '苏晓' };

function matchesStatus(review: Review, status: ListParams['status']): boolean {
  if (status === 'all') return true;
  if (status === 'hidden') return review.status === 'hidden' || review.status === 'rejected';
  return review.status === status;
}

function filterReviews(params: ListParams): Review[] {
  return store.filter((r) => {
    if (r.deleted_at) return false;
    if (params.course_id && r.course_id !== params.course_id) return false;
    if (params.session_id && r.session_id !== params.session_id) return false;
    if (params.teacher_id && r.teacher_id !== params.teacher_id) return false;
    if (params.min_rating != null && r.overall < params.min_rating) return false;
    if (params.max_rating != null && r.overall > params.max_rating) return false;
    if (!matchesStatus(r, params.status)) return false;
    if (params.has_text === 'with_text' && !r.content) return false;
    if (params.has_text === 'without_text' && r.content) return false;
    if (params.date_from && r.submitted_at.slice(0, 10) < params.date_from) return false;
    if (params.date_to && r.submitted_at.slice(0, 10) > params.date_to) return false;
    return true;
  });
}

export function computeStats(list: Review[]): StatsSummary {
  const distribution = [0, 0, 0, 0, 0];
  let sum = 0;
  for (const r of list) {
    distribution[r.overall - 1] += 1;
    sum += r.overall;
  }
  return {
    total: list.length,
    avg: list.length ? Math.round((sum / list.length) * 10) / 10 : 0,
    distribution,
  };
}

export async function listReviews(params: ListParams): Promise<{ list: Review[]; total: number }> {
  await delay();
  const list = filterReviews(params);
  return { list: [...list], total: list.length };
}

export async function getStats(params: ListParams): Promise<StatsSummary> {
  await delay(60);
  return computeStats(filterReviews(params));
}

export async function hideReview(id: string, reason: HideReason, note: string): Promise<void> {
  await delay();
  store = store.map((r) =>
    r.id === id
      ? {
          ...r,
          status: 'hidden',
          hide: { reason, note: note.trim(), by_name: CURRENT_STAFF.name, at: nowStr() },
          updated_at: nowStr(),
        }
      : r,
  );
}

export async function restoreReview(id: string): Promise<void> {
  await delay();
  store = store.map((r) =>
    r.id === id ? { ...r, status: 'published', hide: null, updated_at: nowStr() } : r,
  );
}

export async function replyReview(id: string, content: string): Promise<void> {
  await delay();
  const trimmed = content.trim();
  if (trimmed.length > 300) {
    throw new Error('回复内容不能超过 300 字');
  }
  const ts = nowStr();
  store = store.map((r) => {
    if (r.id !== id) return r;
    const reply: AcademyReply = r.reply
      ? { ...r.reply, content: trimmed, updated_at: ts }
      : { content: trimmed, replied_by: CURRENT_STAFF.id, replied_by_name: CURRENT_STAFF.name, replied_at: ts, updated_at: null };
    return { ...r, reply, updated_at: ts };
  });
}

export async function approveReview(id: string): Promise<void> {
  await delay();
  store = store.map((r) => (r.id === id ? { ...r, status: 'published', updated_at: nowStr() } : r));
}

export async function rejectReview(id: string, note: string): Promise<void> {
  await delay();
  store = store.map((r) =>
    r.id === id
      ? {
          ...r,
          status: 'rejected',
          hide: { reason: 'other', note: note.trim() || '审核驳回：评价内容不符合展示要求', by_name: CURRENT_STAFF.name, at: nowStr() },
          updated_at: nowStr(),
        }
      : r,
  );
}

/** 供自动化校验脚本读取当前全量数据（仅测试辅助，不参与正式接口对接） */
export function __debugAllReviews(): Review[] {
  return [...store];
}
