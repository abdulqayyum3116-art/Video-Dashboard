/** A film contact sheet with three original geometric landscapes. */
export function FilmPoster() {
  return (
    <aside className="film-poster" aria-label="Publishing operations">
      <div className="poster-caption"><span className="registration">+</span> Publishing operations <span className="registration">+</span></div>
      <h2>Every video.<br />Every channel.<br /><em>One clear view.</em></h2>
      <svg className="film-art" viewBox="0 0 600 294" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="sprockets" width="25" height="18" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="12" height="8" rx="2" fill="#ebead9" /></pattern>
          <pattern id="ridge" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V6" stroke="#163c31" strokeWidth="2" /></pattern>
        </defs>
        <g transform="rotate(-12 300 147)">
          <rect x="-120" y="41" width="840" height="212" rx="3" fill="#102a22" />
          <rect x="-120" y="44" width="840" height="15" fill="url(#sprockets)" />
          <rect x="-120" y="231" width="840" height="16" fill="url(#sprockets)" />
          <svg x="-125" y="65" width="255" height="163" viewBox="0 0 255 163">
            <rect width="255" height="163" fill="#abc4db"/><circle cx="197" cy="48" r="25" fill="#f9ecd0"/>
            <path d="M0 92Q54 50 116 91T255 83V163H0" fill="#516d8a"/><path d="M0 135Q65 72 150 123T255 110V163H0" fill="#2d4844"/>
          </svg>
          <svg x="139" y="65" width="255" height="163" viewBox="0 0 255 163">
            <rect width="255" height="163" fill="#eedc9c"/><circle cx="166" cy="50" r="30" fill="#e77648"/>
            <path d="M0 123 77 48 157 133 205 86 255 132V163H0" fill="#739170"/>
            <path d="M0 123 77 48 46 119 92 90 157 133V163H0" fill="url(#ridge)"/>
            <path d="M0 151Q68 115 128 135T255 112V163H0" fill="#224d3a"/>
          </svg>
          <svg x="403" y="65" width="255" height="163" viewBox="0 0 255 163">
            <rect width="255" height="163" fill="#eab39b"/><circle cx="84" cy="46" r="23" fill="#f8e3b3"/>
            <path d="M0 116Q75 57 146 94T255 76V163H0" fill="#b56c58"/><path d="M0 133Q73 84 148 120T255 103V163H0" fill="#734d49"/>
          </svg>
        </g>
      </svg>
      <p>Keep your production team aligned from final edit to published post.</p>
    </aside>
  );
}
