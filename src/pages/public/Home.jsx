import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiHeart, FiPause, FiPlay, FiVideo } from 'react-icons/fi';
import { Save } from '../../layouts/PublicLayout';
import { Cover } from './Gallery';
import { Price } from './Pricing';
import Search from './Search';
import { areaFor, empty, queryFor, readFilters, results } from './directory';

function Card({ farm, rail, eager, guests }) {
  const location = useLocation();
  const amenities = farm.facilities.slice(0, 2);
  const to = '/farmhouses/' + farm.id;
  const state = { directory: location.pathname + location.search, guests };
  return <article className="ff-card">
    <Cover farm={farm} rail={rail} eager={eager}>
      <Link className="ff-open-card" to={to} state={state} aria-label={'View ' + farm.name} />
      <Save farm={farm} compact />
      {farm.example ? <span className="ff-badge">Example</span> :
        !!farm.videos.length && <span className="ff-badge"><FiVideo />Video tour</span>}
    </Cover>
    <div className="ff-card-body">
      <h3>{farm.name}</h3>
      <p>{rail ? amenities.join(' · ') || areaFor(farm) : [areaFor(farm), farm.capacity && farm.capacity + ' guests'].filter(Boolean).join(' · ')}</p>
      <Price farm={farm} />
    </div>
  </article>;
}

function Collection({ road, farms, first }) {
  const list = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useLayoutEffect(() => {
    const el = list.current;
    const check = () => {
      const start = el.scrollLeft <= 2;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    el.addEventListener('scroll', check);
    return () => { observer.disconnect(); el.removeEventListener('scroll', check); };
  }, [farms.length]);
  function scroll(delta) {
    const el = list.current;
    if (el.children.length < 2) return;
    const stride = el.children[1].offsetLeft - el.children[0].offsetLeft;
    el.scrollBy({ left: delta * stride * Math.max(1, Math.floor((el.clientWidth + 20) / stride)), behavior: 'auto' });
  }
  return <section className="ff-collection">
    <div className="ff-row">
      <h2><Link to={'/?' + queryFor({ ...empty, q: road })}>Farmhouses on {road} <FiChevronRight /></Link></h2>
      {!edges.start || !edges.end ? <div className="ff-rail-buttons">
        <button disabled={edges.start} aria-label={'Previous on ' + road} onClick={() => scroll(-1)}><FiChevronLeft /></button>
        <button disabled={edges.end} aria-label={'Next on ' + road} onClick={() => scroll(1)}><FiChevronRight /></button>
      </div> : null}
    </div>
    <div className="ff-track" ref={list} data-road={road}>
      {farms.map((farm, i) => <Card key={farm.id} farm={farm} rail eager={first && i < 2} />)}
    </div>
  </section>;
}

function Spotlight({ farms }) {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const farm = farms[index % farms.length];
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (pause || hover || !visible || farms.length < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % farms.length), 6500);
    return () => clearInterval(timer);
  }, [pause, hover, visible, farms.length]);
  return <section className="ff-feature" ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    <img key={farm.id} src={farm.photos[0].src} loading="lazy" alt={farm.photos[0].caption} />
    <div><small>{[farm.example ? 'Example listing' : 'In the spotlight', areaFor(farm)].filter(Boolean).join(' · ')}</small>
      <h2>{farm.name}</h2>
      <Link className="ff-text" to={'/farmhouses/' + farm.id} onFocus={() => setPause(true)}>View farmhouse <FiArrowUpRight /></Link>
    </div>
    {farms.length > 1 && <div className="ff-actions">
      <button aria-label={pause ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPause(!pause)}>{pause ? <FiPlay /> : <FiPause />}</button>
      <button aria-label="Next farmhouse" onClick={() => { setPause(true); setIndex(index + 1); }}><FiChevronRight /></button>
    </div>}
  </section>;
}

const positions = new Map();
function usePositions(key, ready) {
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    if (!ready) return;
    const tracks = [...document.querySelectorAll('.ff-track')];
    const saved = positions.get(key);
    if (navigation === 'POP' && saved) {
      tracks.forEach((el, i) => el.scrollTo({ left: saved.rails[i] || 0, behavior: 'instant' }));
      window.scrollTo(0, saved.y);
    }
    return () => {
      positions.set(key, { rails: tracks.map(el => el.scrollLeft), y: window.scrollY });
      if (positions.size > 40) positions.delete(positions.keys().next().value);
    };
  }, [key, ready]);
}

export default function Home({ savedOnly = false }) {
  const { farms, saved } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const { key } = useLocation();
  const source = savedOnly ? farms.filter(f => saved.includes(f.id)) : farms;
  const matches = results(source, filters);
  const browsing = !savedOnly && !queryFor(filters);
  const roads = [...new Set(farms.map(areaFor).filter(area => ['Bedian Road', 'Barki Road'].includes(area)))];
  const highlights = farms.filter(f => f.photos.length);
  usePositions(key, !!farms.length);
  function apply(next) {
    setParams(queryFor(next));
    window.scrollTo(0, 0);
  }
  if (!source.length) return <div className="ff-wrap ff-empty">
    {savedOnly && <FiHeart size={36} />}
    <h1>{savedOnly ? 'Save your favourite farmhouses' : 'More farmhouses coming soon'}</h1>
    <p>{savedOnly ? 'Tap the heart on a photo to save a place on this device.' : 'Contact our team for help planning your visit.'}</p>
    <Link className="ff-button" to={savedOnly ? '/' : '/contact'}>{savedOnly ? 'Explore farmhouses' : 'Contact us'}</Link>
  </div>;
  return <>
    <Search farms={source} filters={filters} apply={apply} />
    <div className="ff-wrap ff-directory">
      {browsing && <>
        <h1 className="sr-only">Explore farmhouses in Lahore</h1>
        {roads.map((road, i) => <Collection key={road} road={road} first={!i} farms={farms.filter(f => areaFor(f) === road)} />)}
        {highlights.length > 0 && <Spotlight farms={highlights} />}
      </>}
      <section className="ff-results">
        {!browsing && <h1 className="sr-only">{savedOnly ? 'Saved farmhouses' : 'Find a farmhouse'}</h1>}
        <div className="ff-row">
          <h2 aria-live="polite">{savedOnly ? 'Saved places' : browsing ? 'All farmhouses' : 'Search results'} <span>({matches.length})</span></h2>
          {queryFor(filters) && <button className="ff-text" onClick={() => apply(empty)}>Clear all</button>}
        </div>
        {savedOnly && <p>Saved in this browser on this device.</p>}
        {!!filters.amenities.length && <div className="ff-chips">{filters.amenities.map(name =>
          <button key={name} onClick={() => apply({ ...filters, amenities: filters.amenities.filter(a => a !== name) })}>{name} ×</button>)}</div>}
        {filters.guests && <p>Only places with a confirmed capacity for your group are shown.</p>}
        {!!matches.length && <p>Confirm rates, facilities and dates on WhatsApp.</p>}
        {!matches.length && <div className="ff-empty" role="status"><h2>No matching farmhouses</h2>
          <p>Try removing a filter or searching a different road.</p>
          <button className="ff-button" onClick={() => apply(empty)}>Reset search</button></div>}
        <div className="ff-grid" key={params.toString()}>
          {matches.map((farm, i) => <Card farm={farm} key={farm.id} guests={filters.guests} eager={!browsing && i < 2} />)}
        </div>
      </section>
    </div>
  </>;
}
