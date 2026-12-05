'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { calendar, dayLabel, intensity } from './calendar.js';
import type { ActivityDay } from './calendar.js';

export type { ActivityDay };
export interface ActivityGridProps {
  data: readonly ActivityDay[];
  start?: string;
  end?: string;
  colors?: readonly [string, string, string, string, string];
  label?: string;
  formatDay?: (day: ActivityDay) => string;
  onDayClick?: (day: ActivityDay) => void;
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function ActivityGrid({
  data, start, end, colors, label = 'Activity calendar', formatDay = dayLabel, onDayClick,
}: ActivityGridProps) {
  const { days, max, months, offset, weeks } = useMemo(() => calendar(data, start, end), [data, start, end]);
  const root = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [tip, setTip] = useState<{ day: ActivityDay; x: number; y: number; roomRight: number } | null>(null);
  const active = Math.min(cursor ?? days.length - 1, days.length - 1);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth;
    setCursor(null);
    setTip(null);
  }, [start, end]);

  function describe(button: HTMLButtonElement, day: ActivityDay) {
    if (!root.current) return;
    const cell = button.getBoundingClientRect();
    const box = root.current.getBoundingClientRect();
    const x = cell.left - box.left + cell.width / 2;
    setTip({ day, x, y: cell.top - box.top, roomRight: box.width - x });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Escape') {
      setTip(null);
      return;
    }
    const destinations: Record<string, number> = {
      ArrowLeft: index - 7, ArrowRight: index + 7, ArrowUp: index - 1, ArrowDown: index + 1,
      Home: 0, End: days.length - 1,
    };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(days.length - 1, destinations[event.key]));
    root.current?.querySelector<HTMLButtonElement>('[data-ag-index="' + next + '"]')?.focus();
  }

  const style: Record<string, string | number> = { '--ag-weeks': weeks };
  colors?.forEach((color, i) => { style['--ag-color-' + i] = color; });

  return <div className="activitygrid" role="group" aria-label={label} style={style as CSSProperties} ref={root}>
    <div className="ag-weekdays" aria-hidden="true">
      {weekdays.map((name, i) => <span key={name}>{i % 2 === 1 ? name : ''}</span>)}
    </div>
    <div className="ag-scroll" ref={scroll} onScroll={() => setTip(null)}>
      <div className="ag-months" aria-hidden="true">
        {months.map(({ label, column }) => <span key={column} style={{ gridColumn: column }}>{label}</span>)}
      </div>
      <div className="ag-days" onPointerLeave={() => setTip(null)}>
        {days.map((day, index) => <button
          key={day.date}
          type="button"
          data-ag-index={index}
          data-level={intensity(day.count, max)}
          style={index === 0 ? { gridRowStart: offset + 1 } : undefined}
          tabIndex={active === index ? 0 : -1}
          aria-label={formatDay(day)}
          aria-pressed={selectedDate === day.date}
          onPointerEnter={e => { if (e.pointerType !== 'touch') describe(e.currentTarget, day); }}
          onFocus={e => { setCursor(index); describe(e.currentTarget, day); }}
          onBlur={() => setTip(null)}
          onKeyDown={e => navigate(e, index)}
          onClick={e => {
            setSelectedDate(day.date);
            describe(e.currentTarget, day);
            onDayClick?.(day);
          }}
        />)}
      </div>
    </div>
    <div className="ag-legend" aria-hidden="true">Less
      {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)}
      More
    </div>
    {tip && <div className="ag-tip" aria-hidden="true" style={{
      left: tip.x,
      top: tip.y,
      transform: `translateX(clamp(${-tip.x}px, -50%, calc(${tip.roomRight}px - 100%)))`,
    }}>{formatDay(tip.day)}</div>}
  </div>;
}
