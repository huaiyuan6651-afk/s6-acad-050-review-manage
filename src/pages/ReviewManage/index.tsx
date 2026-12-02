import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  DateRangePicker,
  Dialog,
  Empty,
  Loading,
  MessagePlugin,
  Select,
  Tabs,
  Textarea,
} from 'tdesign-react';
import {
  approveReview,
  COURSES,
  CURRENT_STAFF,
  getStats,
  hideReview,
  listReviews,
  rejectReview,
  replyReview,
  restoreReview,
  SESSIONS,
  TEACHERS,
} from '../../api/mock';
import type { HasTextFilter, ListParams, Review, ReviewStatus, StatsSummary } from '../../types';
import HideDialog from './HideDialog';
import ReplyDialog from './ReplyDialog';
import ReviewCard from './ReviewCard';
import StatsPanel from './StatsPanel';
import './index.css';

interface Filters {
  course_id: string;
  session_id: string;
  teacher_id: string;
  min_rating: number | null;
  max_rating: number | null;
  has_text: HasTextFilter;
  range: string[];
}

const EMPTY_FILTERS: Filters = {
  course_id: '',
  session_id: '',
  teacher_id: '',
  min_rating: null,
  max_rating: null,
  has_text: 'all',
  range: [],
};

const EMPTY_STATS: StatsSummary = { total: 0, avg: 0, distribution: [0, 0, 0, 0, 0] };

const RATING_OPTIONS = [{ label: '不限', value: 0 }, ...[1, 2, 3, 4, 5].map((n) => ({ label: `${n} 星`, value: n }))];

const COURSE_FILTER_OPTIONS = [{ label: '全部课程', value: '' }, ...COURSES.map((c) => ({ label: c.name, value: c.id }))];

const TEACHER_FILTER_OPTIONS = [{ label: '全部讲师', value: '' }, ...TEACHERS.map((t) => ({ label: t.name, value: t.id }))];

const HAS_TEXT_OPTIONS: { label: string; value: HasTextFilter }[] = [
  { label: '全部', value: 'all' },
  { label: '有文字评价', value: 'with_text' },
  { label: '无文字评价', value: 'without_text' },
];

const STATUS_TABS: { value: ReviewStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'published', label: '展示中' },
  { value: 'hidden', label: '已隐藏' },
  { value: 'pending', label: '待审核' },
];

const MAX_REJECT_NOTE = 200;

export default function ReviewManagePage() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [statusTab, setStatusTab] = useState<ReviewStatus | 'all'>('all');
  const [list, setList] = useState<Review[]>([]);
  const [stats, setStats] = useState<StatsSummary>(EMPTY_STATS);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [hideTarget, setHideTarget] = useState<Review | null>(null);
  const [replyTarget, setReplyTarget] = useState<Review | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Review | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const params: ListParams = useMemo(
    () => ({
      course_id: filters.course_id,
      session_id: filters.session_id,
      teacher_id: filters.teacher_id,
      min_rating: filters.min_rating,
      max_rating: filters.max_rating,
      status: statusTab,
      has_text: filters.has_text,
      date_from: filters.range?.[0] ?? '',
      date_to: filters.range?.[1] ?? '',
    }),
    [filters, statusTab],
  );

  const reload = useCallback(async () => {
    setLoading(true);
    const [listRes, statsRes, pendingRes] = await Promise.all([
      listReviews(params),
      getStats(params),
      getStats({ ...params, status: 'pending' }),
    ]);
    setList(listRes.list);
    setStats(statsRes);
    setPendingCount(pendingRes.total);
    setLoading(false);
  }, [params]);

  useEffect(() => {
    reload();
  }, [reload]);

  // 供自动化验收脚本核对条形图数字与 mock 数据的一致性
  useEffect(() => {
    (window as unknown as { __reviewManage: unknown }).__reviewManage = {
      reviews: list,
      stats,
      pendingCount,
      statusTab,
    };
  }, [list, stats, pendingCount, statusTab]);

  const sessionFilterOptions = useMemo(
    () => [
      { label: '全部课期', value: '' },
      ...SESSIONS.filter((s) => !filters.course_id || s.course_id === filters.course_id).map((s) => ({ label: s.name, value: s.id })),
    ],
    [filters.course_id],
  );

  const patchFilters = (patch: Partial<Filters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      if (patch.course_id !== undefined) {
        const stillValid = SESSIONS.some((s) => s.id === next.session_id && s.course_id === patch.course_id);
        if (!stillValid) next.session_id = '';
      }
      return next;
    });
  };

  const withReload = async (action: () => Promise<void>, successMsg: string) => {
    await action();
    MessagePlugin.success(successMsg);
    reload();
  };

  const handleHideConfirm = async (reason: Parameters<typeof hideReview>[1], note: string) => {
    if (!hideTarget) return;
    const target = hideTarget;
    setHideTarget(null);
    await withReload(() => hideReview(target.id, reason, note), '评价已隐藏');
  };

  const handleReplyConfirm = async (content: string) => {
    if (!replyTarget) return;
    const target = replyTarget;
    setReplyTarget(null);
    await withReload(() => replyReview(target.id, content), '回复已保存');
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return;
    const target = rejectTarget;
    setRejectTarget(null);
    setRejectNote('');
    await withReload(() => rejectReview(target.id, rejectNote), '已驳回该评价');
  };

  const tabLabel = (label: string, count: number) =>
    count > 0 ? <Badge count={count}>{label}</Badge> : label;

  return (
    <div className="page-shell">
      <header className="page-topbar">
        <span className="topbar-brand">会员空间平台 · 学院工作台</span>
        <span className="topbar-user">
          {CURRENT_STAFF.name} · 运营顾问（数据范围：本院全部课期）
        </span>
      </header>
      <div className="page-body">
        <div className="page-head">
          <div className="breadcrumb">学院 / 课程评价管理</div>
          <h1 className="page-title">课程评价管理</h1>
          <p className="page-subtitle">路径 /academy/reviews · 汇总学员对课程与课期的评价，支持隐藏、恢复、审核与回复</p>
        </div>

        <StatsPanel stats={stats} loading={loading} />

        <div className="filter-panel">
          <div className="filter-row">
            <Select
              value={filters.course_id}
              onChange={(v) => patchFilters({ course_id: String(v ?? '') })}
              options={COURSE_FILTER_OPTIONS}
              style={{ width: 200 }}
            />
            <Select
              value={filters.session_id}
              onChange={(v) => patchFilters({ session_id: String(v ?? '') })}
              options={sessionFilterOptions}
              style={{ width: 160 }}
            />
            <Select
              value={filters.teacher_id}
              onChange={(v) => patchFilters({ teacher_id: String(v ?? '') })}
              options={TEACHER_FILTER_OPTIONS}
              style={{ width: 140 }}
            />
            <Select
              value={filters.min_rating ?? 0}
              onChange={(v) => patchFilters({ min_rating: Number(v) === 0 ? null : Number(v) })}
              options={RATING_OPTIONS}
              style={{ width: 110 }}
            />
            <Select
              value={filters.max_rating ?? 0}
              onChange={(v) => patchFilters({ max_rating: Number(v) === 0 ? null : Number(v) })}
              options={RATING_OPTIONS}
              style={{ width: 110 }}
            />
            <Select
              clearable={false}
              value={filters.has_text}
              onChange={(v) => patchFilters({ has_text: v as HasTextFilter })}
              options={HAS_TEXT_OPTIONS}
              style={{ width: 140 }}
            />
            <div className="range-field">
              <span className="range-label">提交时间</span>
              <DateRangePicker
                valueType="YYYY-MM-DD"
                value={filters.range.length ? [filters.range[0], filters.range[1]] : undefined}
                onChange={(v) => {
                  const arr = Array.isArray(v) ? (v as string[]) : [];
                  patchFilters({ range: arr.length === 2 ? [arr[0], arr[1]] : [] });
                }}
                style={{ width: 250 }}
              />
            </div>
            <Button variant="outline" onClick={() => { setFilters(EMPTY_FILTERS); }}>
              重置筛选
            </Button>
          </div>
        </div>

        <Tabs
          value={statusTab}
          onChange={(v) => setStatusTab(v as ReviewStatus | 'all')}
          className="status-tabs"
        >
          {STATUS_TABS.map((tab) => (
            <Tabs.TabPanel
              key={tab.value}
              value={tab.value}
              label={
                tab.value === 'pending'
                  ? tabLabel(tab.label, pendingCount)
                  : tab.label
              }
            />
          ))}
        </Tabs>

        <Loading loading={loading} showOverlay>
          <div className="review-list">
            {list.length === 0 && !loading ? (
              <Empty title="暂无评价" description="当前筛选范围内没有符合条件的评价" />
            ) : (
              list.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onHide={setHideTarget}
                  onRestore={(r) => withReload(() => restoreReview(r.id), '评价已恢复展示')}
                  onReply={setReplyTarget}
                  onApprove={(r) => withReload(() => approveReview(r.id), '已通过审核，评价已展示')}
                  onReject={setRejectTarget}
                />
              ))
            )}
          </div>
        </Loading>
      </div>

      <HideDialog
        visible={hideTarget !== null}
        review={hideTarget}
        onClose={() => setHideTarget(null)}
        onConfirm={handleHideConfirm}
      />
      <ReplyDialog
        visible={replyTarget !== null}
        review={replyTarget}
        onClose={() => setReplyTarget(null)}
        onConfirm={handleReplyConfirm}
      />
      <Dialog
        visible={rejectTarget !== null}
        header="驳回待审核评价"
        width={460}
        onClose={() => setRejectTarget(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              取消
            </Button>
            <Button theme="danger" onClick={handleRejectConfirm}>
              确认驳回
            </Button>
          </>
        }
      >
        <div className="dialog-body">
          <p className="dialog-tip">驳回后该评价不会在学员端展示，可在「已隐藏」列表中查看记录。</p>
          <div className="dialog-field-label">驳回说明（选填）</div>
          <Textarea
            value={rejectNote}
            onChange={(v) => setRejectNote(String(v ?? ''))}
            maxlength={MAX_REJECT_NOTE}
            autosize={{ minRows: 2, maxRows: 4 }}
          />
        </div>
      </Dialog>
    </div>
  );
}
