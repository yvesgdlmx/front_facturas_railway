import PropTypes from 'prop-types';

const IconoRecibo = ({ cobrado }) => (
  <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 9V3H4v18l3-2 3 2 1-1" fill="currentColor" fillOpacity=".15" />
    <path d="M8 7h6M8 11h3" />
    {cobrado ? (
      <path d="m12 17 3 3 7-8" strokeWidth="2.2" />
    ) : (
      <g>
        <circle cx="17.5" cy="16.5" r="5" />
        <path d="M17.5 14v2.5l1.7 1" />
      </g>
    )}
  </svg>
);

IconoRecibo.propTypes = { cobrado: PropTypes.bool.isRequired };
export default IconoRecibo;
