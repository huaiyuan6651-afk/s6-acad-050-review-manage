import { useEffect, useState } from 'react';
import { Button, Dialog, Radio, RadioGroup, Textarea } from 'tdesign-react';
import { HIDE_REASON_LABELS, HIDE_REASON_OPTIONS } from '../../api/mock';
import type { HideReason, Review } from '../../types';

interface HideDialogProps {
  visible: boolean;
  review: Review | null;
  onClose: () => void;
  onConfirm: (reason: HideReason, note: string) => Promise<void>;
}

const MAX_NOTE = 200;

/** 隐藏评价弹窗：选择原因（含个人信息 / 广告 / 人身攻击 / 与课程无关 / 其他），可补充说明 */
export default function HideDialog({ visible, review, onClose, onConfirm }: HideDialogProps) {
  const [reason, setReason] = useState<HideReason>('personal_info');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setReason('personal_info');
      setNote('');
    }
  }, [visible, review?.id]);

  const handleOk = async () => {
    if (!review) return;
    setSubmitting(true);
    try {
      await onConfirm(reason, note.slice(0, MAX_NOTE));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      visible={visible}
      header="隐藏评价"
      width={480}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button theme="danger" loading={submitting} onClick={handleOk}>
            确认隐藏
          </Button>
        </>
      }
    >
      <div className="dialog-body">
        <p className="dialog-tip">
          评价「{review ? review.reviewer_name : ''}」对课程「{review ? review.course_name : ''}」提交后将被隐藏，学员端不再展示，员工端保留记录。
        </p>
        <div className="dialog-field-label">隐藏原因</div>
        <RadioGroup value={reason} onChange={(v) => setReason(v as HideReason)}>
          {HIDE_REASON_OPTIONS.map((opt) => (
            <Radio value={opt.value} key={opt.value} className="reason-radio">
              {opt.label}
            </Radio>
          ))}
        </RadioGroup>
        <div className="dialog-field-label">补充说明（选填）</div>
        <Textarea
          value={note}
          onChange={(v) => setNote(String(v ?? ''))}
          maxlength={MAX_NOTE}
          autosize={{ minRows: 2, maxRows: 4 }}
        />
        {review && reason !== 'other' ? (
          <div className="dialog-hint">已选原因：{HIDE_REASON_LABELS[reason]}</div>
        ) : null}
      </div>
    </Dialog>
  );
}
