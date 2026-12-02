import { useEffect, useState } from 'react';
import { Button, Dialog, Textarea } from 'tdesign-react';
import { CURRENT_STAFF } from '../../api/mock';
import type { Review } from '../../types';

interface ReplyDialogProps {
  visible: boolean;
  review: Review | null;
  onClose: () => void;
  onConfirm: (content: string) => Promise<void>;
}

const MAX_REPLY = 300;

/** 学院回复弹窗：回复内容不超过 300 字，已有回复时可编辑 */
export default function ReplyDialog({ visible, review, onClose, onConfirm }: ReplyDialogProps) {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setContent(review?.reply?.content ?? '');
    }
  }, [visible, review?.id]);

  const editing = Boolean(review?.reply);

  const handleOk = async () => {
    if (!review) return;
    const trimmed = content.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      await onConfirm(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      visible={visible}
      header={editing ? '编辑学院回复' : '回复评价'}
      width={520}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button theme="primary" disabled={!content.trim()} loading={submitting} onClick={handleOk}>
            {editing ? '保存修改' : '发布回复'}
          </Button>
        </>
      }
    >
      <div className="dialog-body">
        {review ? (
          <div className="reply-quote">
            <div className="reply-quote-meta">
              {review.reviewer_name} · {review.course_name} · {review.session_name}
            </div>
            <div className="reply-quote-text">{review.content || '（学员未填写文字评价，仅提交了评分）'}</div>
          </div>
        ) : null}
        <div className="dialog-field-label">回复内容（将以「学院」身份展示给学员）</div>
        <Textarea
          value={content}
          onChange={(v) => setContent(String(v ?? ''))}
          maxlength={MAX_REPLY}
          autosize={{ minRows: 4, maxRows: 8 }}
        />
        <div className="dialog-hint">回复人：{CURRENT_STAFF.name}（员工身份学员不可见）</div>
      </div>
    </Dialog>
  );
}
