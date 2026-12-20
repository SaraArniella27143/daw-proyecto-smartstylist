export default function FeaturedLook({ onDiscover }) {
  return (
    <section className="featured-look" aria-label="Look destacado">
      <div className="featured-copy">
        <span className="feature-label"><span /> TU SELECCIÓN DE HOY</span>
        <span className="feature-number">LOOK 001 — EDICIÓN DIARIA</span>
        <h2>Lo sencillo<br />también <em>es especial.</em></h2>
        <p>Prendas que ya son muy tú, combinadas de una forma nueva.</p>
        <button className="feature-button" type="button" onClick={onDiscover}>Descubrir mi look <span aria-hidden="true">↗</span></button>
      </div>
      <div className="look-art" aria-hidden="true">
        <div className="art-sun" />
        <div className="art-figure"><div className="figure-head" /><div className="figure-neck" /><div className="figure-body" /><div className="figure-coat" /><div className="figure-leg figure-leg-left" /><div className="figure-leg figure-leg-right" /><div className="figure-bag" /></div>
        <span className="art-caption">THE EVERYDAY EDIT<br />NO. 01 / 2026</span>
        <span className="art-star art-star-one">✳</span><span className="art-star art-star-two">✦</span>
      </div>
      <div className="feature-pagination"><span className="pagination-active" /><span /><span /></div>
    </section>
  );
}
