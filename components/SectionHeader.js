const paths = {
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8a7.5 7.5 0 0 1 15 0',
  interests: 'M12 3.5l2.4 5.6 6.1.5-4.6 4 1.4 5.9-5.3-3.2-5.3 3.2 1.4-5.9-4.6-4 6.1-.5Z',
  photo: 'M4 6h16v13H4zM8.5 11a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4ZM4.5 17l5-4 3 2.5 3-3 4 4',
  playlist: 'M4 6h16v12H4zM10.5 9.5v5l4-2.5Z',
  projects: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
};

// `icon` is a name from the list above or an icon element.
export default function SectionHeader({ icon, as: Heading = 'h2', plain = false, children }) {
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
        <Heading className="section-header-title">{children}</Heading>
      </div>
    </div>
  );
}
