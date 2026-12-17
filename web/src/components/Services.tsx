import { T } from './T';
import { type Service } from '../content';

interface ServicesProps {
  services: Service[];
  engagement: { uk: string; en: string }[];
}

export default function Services({ services, engagement }: ServicesProps) {
  return (
    <>
      <SectionHead
        index="04"
        title={{ uk: 'Послуги та ціни', en: 'Services & Pricing' }}
        note={{
          uk: 'Прозорі фіксовані ціни. Все, що входить - у картці. Без "зверніться за ціною".',
          en: 'Transparent fixed prices. Everything included is in the card. No "contact for pricing".',
        }}
      />

      <div className="services-grid" data-reveal>
        {services.map((service) => (
          <article key={service.id} className="service-card">
            <header className="service-header">
              <h3>
                <T value={service.name} />
              </h3>
              <div className="service-price">
                <span className="service-amount">
                  {service.price.to === undefined ? (
                    <span className="service-from">
                      <T value={{ uk: 'від', en: 'from' }} />{' '}
                    </span>
                  ) : null}
                  ${service.price.from}
                  {service.price.to === undefined ? null : <>-{service.price.to}</>}
                </span>
                <span className="service-term">
                  <T value={service.term} />
                </span>
              </div>
            </header>
            <p className="service-description">
              <T value={service.description} />
            </p>
            <ul className="service-includes">
              {service.includes.map((item, i) => (
                <li key={i}>
                  <span className="service-check" aria-hidden="true" />
                  <T value={item} />
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="services-engagement" data-reveal>
        <h4>
          <T value={{ uk: 'Умови співпраці', en: 'Engagement terms' }} />
        </h4>
        <ul>
          {engagement.map((item, i) => (
            <li key={i}>
              <T value={item} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function SectionHead({
  index,
  title,
  note,
}: {
  index: string;
  title: { uk: string; en: string };
  note?: { uk: string; en: string };
}) {
  return (
    <div className="section-head" data-reveal>
      <span className="section-index">{index}</span>
      <h2 className="section-title">
        <T value={title} />
      </h2>
      {note ? (
        <p className="section-note">
          <T value={note} />
        </p>
      ) : null}
    </div>
  );
}