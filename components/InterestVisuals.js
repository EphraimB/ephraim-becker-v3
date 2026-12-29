const SVG_BASE = '/assets/svgs/';

export default function InterestVisuals({ svgType }) {
  if (!svgType) return null;

  return (
    <img
      src={`${SVG_BASE}${svgType}.svg?v=4`}
      alt={svgType}
      width="100%"
      className="interest-visuals-img"
    />
  );
}
