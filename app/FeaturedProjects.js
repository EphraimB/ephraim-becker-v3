import Link from 'next/link';

import PROJECTS from '../data/projects.json';

const FEATURED = PROJECTS
  .filter((project) => project.featured)
  .sort((a, b) => a.featured.order - b.featured.order);

export default function FeaturedProjects() {
  return (
    <section className="featured-projects" aria-labelledby="featured-projects-label">
      <h2 className="dashboard-section-label" id="featured-projects-label">
        <span aria-hidden="true">// </span>Featured projects
      </h2>
      <div className="featured-projects-grid">
        {FEATURED.map(({ id, title, category, featured }, index) => (
          <Link key={id} href={`/portfolio?project=${id}`}
            className={`featured-project ${index === 0 ? 'featured-project--lead' : ''}`}>
            <img src={featured.image} alt="" className="featured-project-img" />
            <div className="featured-project-copy">
              {featured.award && <span className="featured-project-award">{featured.award}</span>}
              <h3 className="featured-project-title">{title}</h3>
              <span className="featured-project-category">{category}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
