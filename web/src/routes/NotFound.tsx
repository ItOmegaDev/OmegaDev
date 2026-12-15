import { Link } from 'react-router';
import { T } from '../components/T';
import { Arrow } from '../site';

export default function NotFound() {
  return (
    <main id="main" className="case-missing">
      <section className="not-found" data-reveal>
        <h1 className="not-found-code mono">404</h1>
        <p className="not-found-text">
          <T value={{ uk: 'Сторінку не знайдено', en: 'Page not found' }} />
        </p>
        <Link to="/" className="case-link">
          <T value={{ uk: 'На головну', en: 'Back home' }} />
          <Arrow />
        </Link>
      </section>
    </main>
  );
}
