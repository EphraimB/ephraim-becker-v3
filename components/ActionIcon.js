const paths = {
  back: 'M10 7 5 12l5 5M5.5 12H19',
  expand: 'M14 5h5v5M10 19H5v-5M19 5l-6 6M5 19l6-6',
  hologram: 'M12 4l4.5 2.6v5.2L12 14.4l-4.5-2.6V6.6ZM7.5 6.6 12 9.2l4.5-2.6M12 9.2v5.2M7 19.5h10M9.5 17h5',
};

export default function ActionIcon({ name }) {
  return (
    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
