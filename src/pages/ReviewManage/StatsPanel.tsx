import type { StatsSummary } from '../../types';
import './index.css';

interface StatsPanelProps {
  stats: StatsSummary;
  loading: boolean;
}

/** 顶部统计：当前筛选范围内的评价数、均分与 1–5 星分布条形图（纯 CSS 条形） */
export default function StatsPanel({ stats, loading }: StatsPanelProps) {
  const max = Math.max(1, ...stats.distribution);
  const stars = [5, 4, 3, 2, 1];
  return (
    <div className="stats-panel" data-testid="stats-panel">
      <div className="stat-card">
        <div className="stat-num" data-testid="stat-total">
          {loading ? '-' : stats.total}
        </div>
        <div className="stat-label">评价数（当前筛选范围）</div>
      </div>
      <div className="stat-card">
        <div className="stat-num" data-testid="stat-avg">
          {loading ? '-' : stats.avg.toFixed(1)}
        </div>
        <div className="stat-label">平均分</div>
      </div>
      <div className="stat-bars">
        {stars.map((star) => {
          const count = stats.distribution[star - 1];
          const pct = Math.round((count / max) * 100);
          return (
            <div className="bar-row" key={star}>
              <span className="bar-label">{star} 星</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="bar-count" data-star={star}>
                {loading ? '-' : count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
