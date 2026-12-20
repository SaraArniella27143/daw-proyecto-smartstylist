import Brand from '../../../shared/components/Brand';

export default function AuthStory() {
  return (
    <section className="auth-story">
      <Brand className="brand-light" />
      <div className="story-copy">
        <span className="eyebrow">TU ESTILO, A TU MANERA</span>
        <h1>Vestirte bien<br />empieza <em>contigo.</em></h1>
        <p>Un armario que te entiende. Looks que hablan de ti. Y cada día, una nueva forma de sentirte bien.</p>
      </div>
      <div className="story-orbit story-orbit-one" />
      <div className="story-orbit story-orbit-two" />
    </section>
  );
}
