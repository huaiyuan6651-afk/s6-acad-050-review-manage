import { Button, Popconfirm, Tag } from 'tdesign-react';
import type { TagProps } from 'tdesign-react';
import { HIDE_REASON_LABELS, STATUS_LABELS } from '../../api/mock';
import type { Review } from '../../types';
import Stars from './Stars';
import './index.css';

interface ReviewCardProps {
  review: Review;
  onHide: (review: Review) => void;
  onRestore: (review: Review) => void;
  onReply: (review: Review) => void;
  onApprove: (review: Review) => void;
  onReject: (review: Review) => void;
}

const STATUS_TAG_THEME: Record<Review['status'], TagProps['theme']> = {
  published: 'success',
  hidden: 'default',
  pending: 'warning',
  rejected: 'danger',
};

export default function ReviewCard({ review, onHide, onRestore, onReply, onApprove, onReject }: ReviewCardProps) {
  return (
    <div className="review-card" data-review-id={review.id}>
      <div className="card-header">
        <div className="card-header-left">
          {/* 工作台为员工端：按任务书约定评价人对员工可见，非匿名展示全名；匿名评价仍展示全名并附匿名标记 */}
          <span className="reviewer-name">{review.reviewer_name}</span>
          {review.is_anonymous ? <Tag theme="default" variant="light">匿名评价 · 员工可见评价人</Tag> : null}
          <Tag theme={STATUS_TAG_THEME[review.status]} variant="light">
            {STATUS_LABELS[review.status]}
          </Tag>
        </div>
        <span className="submit-time">提交于 {review.submitted_at}</span>
      </div>

      <div className="card-course-line">
        {review.course_name} · {review.session_name} · 讲师：{review.teacher_name}
      </div>

      <div className="score-row">
        <span className="overall-num">{review.overall.toFixed(1)}</span>
        <Stars value={review.overall} size="lg" />
        <span className="score-detail">
          内容 {review.scores.content.toFixed(1)} ｜ 实战 {review.scores.practice.toFixed(1)} ｜ 氛围 {review.scores.atmosphere.toFixed(1)}
        </span>
      </div>

      {review.preset_tags.length > 0 ? (
        <div className="preset-tags">
          {review.preset_tags.map((tag) => (
            <Tag key={tag} theme="primary" variant="light">
              {tag}
            </Tag>
          ))}
        </div>
      ) : null}

      {review.content ? (
        <p className="review-content">{review.content}</p>
      ) : (
        <p className="review-content review-content-empty">学员未填写文字评价，仅提交了评分</p>
      )}

      {review.hide ? (
        <div className="hide-info">
          隐藏原因：{HIDE_REASON_LABELS[review.hide.reason]}
          {review.hide.note ? ` · ${review.hide.note}` : ''} · 操作人 {review.hide.by_name} · {review.hide.at}
        </div>
      ) : null}

      {review.reply ? (
        <div className="reply-block">
          <div className="reply-meta">
            学院回复 · {review.reply.replied_by_name} · {review.reply.updated_at ?? review.reply.replied_at}
          </div>
          <div className="reply-text">{review.reply.content}</div>
        </div>
      ) : null}

      <div className="card-actions">
        {review.status === 'published' ? (
          <>
            <Button variant="outline" theme="default" size="small" onClick={() => onHide(review)}>
              隐藏
            </Button>
            <Button variant="outline" theme="primary" size="small" onClick={() => onReply(review)}>
              {review.reply ? '编辑回复' : '回复'}
            </Button>
          </>
        ) : null}
        {review.status === 'hidden' || review.status === 'rejected' ? (
          <>
            <Popconfirm content="确认恢复展示该评价？学员端将重新可见。" onConfirm={() => onRestore(review)}>
              <Button variant="outline" theme="primary" size="small">
                恢复展示
              </Button>
            </Popconfirm>
            <Button variant="outline" theme="default" size="small" onClick={() => onReply(review)}>
              {review.reply ? '编辑回复' : '回复'}
            </Button>
          </>
        ) : null}
        {review.status === 'pending' ? (
          <>
            <Popconfirm content="通过后该评价将在学员端展示，确认通过？" onConfirm={() => onApprove(review)}>
              <Button variant="base" theme="primary" size="small">
                通过
              </Button>
            </Popconfirm>
            <Button variant="outline" theme="danger" size="small" onClick={() => onReject(review)}>
              驳回
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
