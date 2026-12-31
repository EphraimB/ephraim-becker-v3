function Icon({ children, width = 1.7 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const SearchIcon = () => <Icon><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></Icon>;

export const CheckIcon = () => <Icon width="2"><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;

export const LocationIcon = () => (
  <Icon><path d="M18 9a6 6 0 1 0-12 0c0 4.5 6 10 6 10s6-5.5 6-10Z" /><circle cx="12" cy="9" r="2" /></Icon>
);

export const BicycleIcon = () => (
  <Icon>
    <circle cx="5" cy="17" r="3.8" /><circle cx="19" cy="17" r="3.8" />
    <path d="m5 17 4.8-7 3 7H5m7.8 0 3.1-7H9.8m9.2 7-3.4-11H19M8 8h3" />
  </Icon>
);

// One of the drawings in public/assets/svgs, such as `nav_museum` or `interest_music`.
export const CityIcon = ({ name }) => <Icon width="1.4"><use href={`/assets/svgs/${name}.svg#icon`} /></Icon>;
