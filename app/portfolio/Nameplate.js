import personal from '../../data/personal.json';

// The plate on the rack that says whose projects these are.
export default function Nameplate() {
  return (
    <div className="nameplate">
      <img src="/assets/images/profile-small.webp" alt="" width="42" height="42" />
      <p className="nameplate-copy">
        <span className="nameplate-name">{personal.name}</span>{' '}
        <span className="nameplate-line">
          {personal.studies}<span className="nameplate-school"> at {personal.school}</span>
        </span>
      </p>
    </div>
  );
}
