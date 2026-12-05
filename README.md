# ActivityGrid

A GitHub-style activity calendar for React. Each square represents a day. Its color shows how much happened. Hover or focus a day to see its count.

<img src="https://raw.githubusercontent.com/allenlinsh/activitygrid/main/examples/reading-log/preview.gif" width="480" alt="A reading calendar starts with no selection. Clicking a date outlines it in black and lists its papers. Clicking the next date moves the outline.">

Select a day in the [reading log example](examples/reading-log/main.jsx) to see its papers. Run it from the repo root.

```sh
npm ci
npm run demo
```

Open [localhost:4417](http://localhost:4417).

## Usage

```sh
npm install @alnln222/activitygrid
```

```tsx
import { ActivityGrid } from '@alnln222/activitygrid';
import '@alnln222/activitygrid/style.css';

<ActivityGrid
  data={[{ date: '2026-12-04', count: 2 }]}
  start="2026-01-01"
  end="2026-12-31"
  label="Reading activity"
  formatDay={({ date, count }) => `${date}: ${count} papers`}
  onDayClick={({ date }) => openReadingLog(date)}
/>
```

Pass daily counts using `YYYY-MM-DD` dates. Missing days count as zero. Multiple entries on the same day add together. By default the calendar shows the last 365 days through today in UTC. Set `start` and `end` for an inclusive date range.

Pass five CSS colors in `colors` to customize the scale. The first represents zero. The other four divide the range up to the largest visible count into equal intervals.

The grid scrolls horizontally on narrow screens, starting at the most recent date. Tab into it and use the arrow keys to move by day or week. Home and End jump to the first and last dates. Enter, Space, and tap select a day.
