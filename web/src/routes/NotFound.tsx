import { Link } from 'react-router';
import { T } from '../components/T';
import { Arrow } from '../site';
import { CHANNEL_CODE } from '../signal/engine';

export default function NotFound() {
  return (
    <main id="main" className="lost" data-reveal>
      <div className="lost-plate">
        <span className="lost-code mono">CH.{CHANNEL_CODE.missing}</span>
        <h1 className="lost-title">404</h1>
        <p className="lost-text">
          <T value={{ uk: 'Канал не існує. Сигнал втрачено.', en: 'Channel does not exist. No carrier.' }} />
        </p>
        <Link to="/" className="lost-link mono" data-cursor="HOME">
          <span aria-hidden="true">←</span>
          <T value={{ uk: 'Повернутись на CH.00', en: 'Return to CH.00' }} />
          <Arrow />
        </Link>
      </div>
    </main>
  );
}
