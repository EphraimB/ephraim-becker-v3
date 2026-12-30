import { marks } from '../../lib/portfolio-search';

const paths = {
  hand: 'M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
  ai: 'M11 4l1.7 5.3L18 11l-5.3 1.7L11 18l-1.7-5.3L4 11l5.3-1.7ZM18.5 16v4m-2-2h4',
};

// The stamp on a slate that shows how the project was made. Set `labelled` when no text beside it says so.
export default function MakersMark({ made, labelled = false }) {
  if (!marks[made]) return null;
  const naming = labelled ? { role: 'img', 'aria-label': marks[made].label } : { 'aria-hidden': true };

  return (
    <svg className="makers-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" {...naming}>
      <path d={paths[made]} />
    </svg>
  );
}
