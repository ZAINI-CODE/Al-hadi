import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiCamera, FiPause, FiPlay, FiSearch, FiVideo } from 'react-icons/fi';
import { Cover } from './Gallery';
import { money, startingRate, rateLabel } from './Pricing';
import Location from './Location';
import Facilities from './Facilities';
import { facilityLabel } from '../../utils/facilityIcons';

function Highlights({ farms }) {
  const [index, setIndex] = useState(0);
  const [paused, pause] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hover, setHover] = useState(false);
  const count = farms.length;
  const farm = farms[index % count];
  useEffect(() => {
    if (paused || hover || count < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % count), 6000);
    return () => clearInterval(timer);
  }, [paused, hover, count]);

  function move(step) {
    pause(true);
    setIndex(i => (i + count + step) % count);
  }
  return <section className="ff-hero" aria-label="Featured farmhouses">
    <div className="ff-intro">
      <span className="ff-kicker">Farmhouse collection</span>
      <h1>Find your<br /><em>farmhouse.</em></h1>
      <p>Compare prices, explore the grounds and plan your gathering with our team.</p>
      <a href="#directory" className="ff-button">Explore farmhouses <FiArrowRight /></a>
    </div>
    <div className="ff-feature" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="ff-slide" key={farm.id}><Cover farm={farm} eager /></div>
      {farm.example && <span className="ff-example">Example listing</span>}
      <div className="ff-strip">
        <div>
          <span>{String(index % count + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <Link to={'/farmhouses/' + farm.id} onFocus={() => pause(true)}>{farm.name} <FiArrowUpRight /></Link>
        </div>
        {count > 1 && <div className="ff-arrows">
          <button aria-label="Previous farmhouse" onClick={() => move(-1)}><FiArrowLeft /></button>
          <button aria-label={paused ? 'Play highlights' : 'Pause highlights'} onClick={() => pause(v => !v)}>{paused ? <FiPlay /> : <FiPause />}</button>
          <button aria-label="Next farmhouse" onClick={() => move(1)}><FiArrowRight /></button>
        </div>}
      </div>
    </div>
  </section>;
}

const empty = { term: '', guests: '', budget: '', facility: '', sort: '' };

export default function Home() {
  const farms = useOutletContext();
  const [filters, setFilters] = useState(empty);
  const { term, guests, budget, facility, sort } = filters;
  const bind = key => ({ value: filters[key], onChange: e => setFilters({ ...filters, [key]: e.target.value }) });
  const options = [...new Set(farms.flatMap(f => f.facilities))].sort();
  const search = value => value.toLowerCase().replace(/\bburki\b/g, 'barki').trim();
  const matches = farms.filter(f =>
    search(f.name + ' ' + f.area).includes(search(term)) &&
    (!guests || Number(f.capacity) >= Number(guests)) &&
    (!budget || startingRate(f) <= Number(budget)) &&
    (!facility || f.facilities.includes(facility))
  );
  if (sort === 'price') matches.sort((a, b) => startingRate(a) - startingRate(b));
  if (sort === 'capacity') matches.sort((a, b) => b.capacity - a.capacity);

  if (!farms.length) return <div className="ff-empty"><h2>More farmhouses coming soon</h2><p>Send a WhatsApp enquiry to speak with our team.</p></div>;

  return <>
    <Highlights farms={farms} />
    <section id="directory">
      <div className="ff-filters" role="search">
        <label>Farmhouse or area<span><FiSearch /><input type="search" placeholder="Search by name or area" {...bind('term')} /></span></label>
        <label>Guests<input type="number" min="1" placeholder="Any group size" {...bind('guests')} /></label>
        <label>Max starting rate (PKR)<input type="number" min="1" placeholder="Any price" {...bind('budget')} /></label>
        <label>Facility<select {...bind('facility')}><option value="">All facilities</option>
          {options.map(name => <option key={name} value={name}>{facilityLabel(name)}</option>)}</select></label>
        <button onClick={() => setFilters(empty)}>Reset</button>
      </div>
      <div className="ff-title">
        <h2>Farmhouses <sup aria-live="polite">{matches.length}</sup></h2>
        <select aria-label="Sort listings" {...bind('sort')}><option value="">Featured</option>
          <option value="price">Lowest price</option><option value="capacity">Largest capacity</option></select>
      </div>
      {farms.some(f => !f.example) && <p className="ff-disclaimer">Rates are estimates. Confirm prices, facilities and dates on WhatsApp.{guests && ' Only farmhouses with a listed capacity are shown.'}</p>}
      {matches.some(f => f.example) && <p className="ff-disclaimer">Example listings use illustrations, sample prices and sample facilities.</p>}
      {!matches.length && <div className="ff-empty" role="status"><h2>No farmhouses match</h2><button className="ff-button" onClick={() => setFilters(empty)}>Clear filters</button></div>}
      <div className="ff-grid">
        {matches.map(f => <Link key={f.id} to={'/farmhouses/' + f.id} className="ff-card">
          <div className="ff-cover">
            <Cover farm={f} />
            {f.example && <span className="ff-example">Example</span>}
            <span className="ff-counter"><FiCamera />{f.photos.length}{!!f.videos.length && <><FiVideo />{f.videos.length}</>}</span>
          </div>
          <div className="ff-card-body">
            <h3>{f.name}</h3>
            <Location farm={f} />
            <Facilities farm={f} compact />
            <div className="ff-rate">
              <div>{Number.isFinite(startingRate(f)) && <small>{rateLabel(f)}</small>}<b>{money(startingRate(f))}</b></div>
              <span>View details <FiArrowUpRight /></span>
            </div>
          </div>
        </Link>)}
      </div>
    </section>
  </>;
}
