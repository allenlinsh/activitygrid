# ActivityGrid

A GitHub-style activity calendar for React. Each square represents a day. Its color shows how much happened. Hover or focus a day to see its count.

<img src="examples/reading-log/preview.gif" width="480" alt="A six-month reading calendar starts with no day selected. A pointer hovers over two dates to show their counts, then clicks each to list its papers.">

Select a day in the [reading log example](examples/reading-log/main.jsx) to see its papers. Run it from the repo root.

```sh
npm ci
npm run demo
```

Open [localhost:4417](http://localhost:4417).

## Usage

```tsx
import { ActivityGrid } from 'activitygrid';
import 'activitygrid/style.css';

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

Requires React 18 or 19. To try it before the npm release, clone the repo, run `npm ci` and `npm pack`, then install the resulting archive in your app. Run `npm test` to compile the TypeScript and test the calendar.
