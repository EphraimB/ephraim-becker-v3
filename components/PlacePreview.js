import AresDashboard from '../app/page';
import SlateRack from '../app/portfolio/SlateRack';
import { exhibits, stops } from '../app/museum/stops';
import { filterProjects } from '../lib/portfolio-search';
import '../app/portfolio/styles.css';
import '../app/museum/styles.css';

const everything = { query: '', shelf: null };

// What each place looks like in the city view. These are made from the pages' own parts and content instead of
// screenshots, so they never go out of date. The museum changes the whole page, so only its first label is here.
const places = {
  suite: () => <AresDashboard />,
  portfolio: () => (
    <div className="citizen-card-shell portfolio-shell">
      <div className="walking-content-container portfolio-content-container">
        <SlateRack criteria={everything} entries={filterProjects(everything)} onOpen={() => {}} />
      </div>
    </div>
  ),
  museum: () => (
    <div className="museum-preview">
      <div className="museum-dock">
        <div className="museum-label">
          <div className="museum-place"><span>{exhibits.length} exhibits</span><button type="button">All exhibits</button></div>
          <section className="museum-card" data-here=""><h2>{stops[0].title}</h2><p>{stops[0].text}</p></section>
          <div className="museum-steps">
            <button type="button" className="museum-next"><strong>Start</strong> <span>{exhibits[0].name}</span></button>
          </div>
        </div>
      </div>
    </div>
  ),
};

export default function PlacePreview({ id }) {
  const Place = places[id];
  return Place && <div className="workspace-deck"><Place /></div>;
}
