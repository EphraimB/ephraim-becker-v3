import PROJECTS from '../../data/projects.json';
import SectionHeader from '../../components/SectionHeader';

const FEATURED = PROJECTS
  .filter((project) => project.featured)
  .sort((a, b) => a.featured.order - b.featured.order);

export default function FeaturedProjects({ onOpen }) {
  return (
    <section className="featured-projects">
      <SectionHeader icon="interests">Featured projects</SectionHeader>
      <div className="featured-projects-grid">
        {FEATURED.map((project) => (
          <article key={project.id} className="featured-project">
            <img src={project.featured.image} alt="" className="featured-project-img" />
            <div className="featured-project-copy">
              {project.featured.award && (
                <span className="featured-project-award">{project.featured.award}</span>
              )}
              <h3 className="featured-project-title">
                <button type="button" className="project-title-button" aria-haspopup="dialog"
                  onClick={(event) => onOpen(project, event.currentTarget)}>{project.title}</button>
              </h3>
              <span className="featured-project-category">{project.category}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
