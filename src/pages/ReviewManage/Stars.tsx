import './index.css';

interface StarsProps {
  value: number;
  size?: 'sm' | 'lg';
}

/** 只读星级展示，纯 CSS 实现，不依赖图表或图标库 */
export default function Stars({ value, size = 'sm' }: StarsProps) {
  const cls = size === 'lg' ? 'stars stars-lg' : 'stars';
  return (
    <span className={cls} aria-label={`${value} 星`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'star star-on' : 'star star-off'}>
          ★
        </span>
      ))}
    </span>
  );
}
