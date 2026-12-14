import { Link } from 'react-router';
import { T } from '../components/T';

export default function NotFound() {
  return (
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
  );
}

function Arrow() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M13.5 4.5 4.5 13.5M12.5 4.5h-8v8" />
    </svg>
  );
}