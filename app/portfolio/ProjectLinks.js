const labels = { github: 'See the code', youtube: 'Watch the video', demo: 'Try it' };

// A project's links, named by what they do. Downloads use their own description.
export default function ProjectLinks({ links }) {
  return links.map(({ src, type, description }) => (
    <a key={src} className="slate-action" href={src}
      {...(type === 'download' ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}>
      {labels[type] ?? description}
    </a>
  ));
}
