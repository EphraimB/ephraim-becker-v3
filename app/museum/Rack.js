import { filterProjects, projectMarks, shelves } from '../../lib/portfolio-search';
import MakersMark from '../portfolio/MakersMark';

const FRONT_SLATES = 5;
const everything = filterProjects({ query: '', shelf: null });
const front = everything.slice(0, FRONT_SLATES);

// A copy of the Portfolio Archives' rack with its first few slates. History shows it in its older style too.
export default function Rack() {
  const [{ project: pulled }] = front;

  return (
    <div className="museum-prop museum-rack">
      <div className="museum-shelves">
        <span>All {everything.length}</span>
        {shelves.map(({ id, label }) => <span key={id}>{label} {filterProjects({ query: '', shelf: id }).length}</span>)}
      </div>
      <div className="museum-slates">
        <ul>
          {front.map(({ project, year }) => (
            <li key={project.id}>
              {project.thumb && <img src={project.thumb} alt="" width="104" height="69" />}
              <span className="museum-slate-name">{project.title}<small>{project.hook}</small></span>
              <time>{year ?? project.status}</time>
              {projectMarks(project).map(({ made }) => <MakersMark key={made} made={made} />)}
            </li>
          ))}
        </ul>
        <div className="museum-glare" />
        <div className="museum-peek">
          <img src={pulled.cover ?? pulled.image ?? pulled.images?.[0]} alt="" />
          {pulled.award && <b>{pulled.award}</b>}
          <span>See the full project</span>
        </div>
      </div>
    </div>
  );
}
