import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ActivityGrid } from '@alnln222/activitygrid';
import '@alnln222/activitygrid/style.css';
import './style.css';
import { papers } from './papers.js';

const sessions = papers.flatMap(paper =>
  paper.sessions.map(day => ({ date: '2025-' + day, count: 1, paper }))
);
const dateLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});
const formatDate = date => dateLabel.format(new Date(date + 'T00:00:00Z'));

function ReadingLog() {
  const [selectedDate, setSelectedDate] = useState(null);
  const entries = sessions.filter(session => session.date === selectedDate);

  return <>
    <h1>Reading log</h1>
    <p className="period">January–June 2025 · Sample entries</p>
    <ActivityGrid
      data={sessions}
      start="2025-01-01"
      end="2025-06-30"
      label="Paper reading activity"
      formatDay={({ date, count }) =>
        `${count} ${count === 1 ? 'paper' : 'papers'} on ${formatDate(date)}`
      }
      onDayClick={({ date }) => setSelectedDate(date)}
    />
    <div aria-live="polite" aria-atomic="true">
      {selectedDate && <section className="entries">
        <h2><time dateTime={selectedDate}>{formatDate(selectedDate)}</time></h2>
        {entries.length ? <ul>
          {entries.map(({ paper }) => <li key={paper.url}>
            <a href={paper.url}>{paper.title}</a>
          </li>)}
        </ul> : <p>No papers logged.</p>}
      </section>}
    </div>
  </>;
}

createRoot(document.getElementById('root')).render(<ReadingLog />);
