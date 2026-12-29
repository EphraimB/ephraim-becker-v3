const paths = {
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8a7.5 7.5 0 0 1 15 0',
  interests: 'M12 3.5l2.4 5.6 6.1.5-4.6 4 1.4 5.9-5.3-3.2-5.3 3.2 1.4-5.9-4.6-4 6.1-.5Z',
  photo: 'M4 6h16v13H4zM8.5 11a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4ZM4.5 17l5-4 3 2.5 3-3 4 4',
  playlist: 'M4 6h16v12H4zM10.5 9.5v5l4-2.5Z',
  archive: 'M4 5h16v4H4zM5.5 9v10h13V9M10 13h4',
  museum: 'M4 9l8-5 8 5ZM6 9v8m4-8v8m4-8v8m4-8v8M4 20h16M4.5 17h15',
  rocket: 'M12 3c3.2 2.4 4.5 5.6 4.5 9.5L14 16h-4l-2.5-3.5C7.5 8.6 8.8 5.4 12 3ZM12 10.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6ZM7.5 12.5 5 16.5l3.5-.5m8-3.5 2.5 4-3.5-.5M12 18.5V21',
  projects: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  search: 'M10.5 16a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM15 15l4.5 4.5',
  compass: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM15.5 8.5l-2 5-5 2 2-5Z',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  spark: 'M11 4l1.7 5.3L18 11l-5.3 1.7L11 18l-1.7-5.3L4 11l5.3-1.7ZM18.5 16v4m-2-2h4',
};

// `icon` is a name from the list above or an icon element.
export default function SectionHeader({ icon, eyebrow, as: Heading = 'h2', plain = false, children }) {
  return (
    <div className={`section-header ${plain ? 'section-header--plain' : ''}`}>
      <span className="section-header-icon" aria-hidden="true">
        {typeof icon === 'string' ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round">
            <path d={paths[icon]} />
          </svg>
        ) : icon}
      </span>
      <div className="section-header-copy">
        {eyebrow && <span className="section-header-eyebrow">{eyebrow}</span>}
        <Heading className="section-header-title">{children}</Heading>
      </div>
    </div>
  );
}
