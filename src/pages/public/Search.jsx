import { useState } from 'react';
import { FiCheck, FiMapPin, FiMinus, FiPlus, FiSearch, FiSliders, FiX } from 'react-icons/fi';
import { LuLayoutGrid, LuWaves, LuTrees, LuPartyPopper, LuBedDouble, LuFlame, LuGamepad2 } from 'react-icons/lu';
import { facilityLabel } from '../../utils/facilityIcons';
import { categories, empty, results } from './directory';
import { money } from './Pricing';
import Dialog from './Dialog';

const icons = [LuLayoutGrid, LuWaves, LuTrees, LuPartyPopper, LuBedDouble, LuFlame, LuGamepad2];
const countText = n => n + (n === 1 ? ' farmhouse' : ' farmhouses');
const digits = (value, length) => value.replace(/\D/g, '').replace(/^0+/, '').slice(0, length);

function FilterSheet({ focus, farms, filters, apply, close }) {
  const [draft, setDraft] = useState(filters);
  const { q, guests, budget, amenities, sort, category } = draft;
  const options = [...new Set([...farms.flatMap(f => f.facilities), ...amenities])].sort();
  const change = values => setDraft(d => ({ ...d, ...values }));
  const count = results(farms, draft).length;
  function toggle(item) {
    change({ amenities: amenities.includes(item) ? amenities.filter(x => item !== x) : [...amenities, item] });
  }
  return <Dialog className="ff-filter-dialog" label="Search and filters" onClose={close}>
    <form className="ff-filter-form" onSubmit={e => { e.preventDefault(); apply(draft); close(); }}>
      <div className="ff-row ff-modal-top">
        <h2>Search and filters</h2>
        <button className="ff-circle" type="button" onClick={close} aria-label="Close filters"><FiX /></button>
      </div>
      <div className="ff-filter-body">
        <section>
          <label>Where
            <input type="search" placeholder="Farmhouse, road or facility" maxLength={100} value={q}
              data-focus={focus === 'where'} onChange={e => change({ q: e.target.value })} />
          </label>
          <div className="ff-chips">{['Bedian Road', 'Barki Road'].map(road =>
            <button key={road} type="button" aria-pressed={q === road} onClick={() => change({ q: q === road ? '' : road })}>
              <FiMapPin />{road}</button>)}</div>
        </section>
        <section>
          <div className="ff-row">
            <label htmlFor="ff-guests">Guests</label>
            <div className="ff-stepper">
              <button type="button" className="ff-circle" aria-label="Remove guest" disabled={!guests}
                onClick={() => change({ guests: String(Number(guests) - 1 || '') })}><FiMinus /></button>
              <input id="ff-guests" inputMode="numeric" placeholder="Any" value={guests} data-focus={focus === 'guests'}
                onChange={e => change({ guests: digits(e.target.value, 6) })} />
              <button type="button" className="ff-circle" aria-label="Add guest" disabled={Number(guests) >= 100000}
                onClick={() => change({ guests: String(Number(guests) + 1) })}><FiPlus /></button>
            </div>
          </div>
          <p>Leave blank to include places with unconfirmed capacity.</p>
        </section>
        <section>
          <label>Maximum starting price (PKR)
            <input inputMode="numeric" placeholder="Any budget" value={budget} data-focus={focus === 'budget'}
              onChange={e => change({ budget: digits(e.target.value, 8) })} />
          </label>
          <div className="ff-chips">{['30000','50000','100000'].map(n =>
            <button type="button" key={n} aria-pressed={budget === n} onClick={() => change({ budget: budget === n ? '' : n })}>{Number(n).toLocaleString('en-PK')}</button>)}</div>
          {budget && <p>Places with prices on request are excluded.</p>}
        </section>
        <section><label>Sort by<select value={sort} onChange={e => change({ sort: e.target.value })}>
          <option value="">Featured</option><option value="price">Lowest starting price</option>
          <option value="capacity">Largest capacity</option></select></label></section>
        {category && <section><button type="button" className="ff-text" onClick={() => change({ category: '' })}>Remove category · {category} <FiX /></button></section>}
        <section><h3>Facilities</h3><p>Choose everything you need.</p>
          <div className="ff-chips">{options.map(item => <button key={item} type="button"
            aria-pressed={amenities.includes(item)} onClick={() => toggle(item)}>
            {facilityLabel(item)}{amenities.includes(item) && <FiCheck />}</button>)}</div>
        </section>
      </div>
      <div className="ff-row ff-modal-foot">
        <button className="ff-text" type="button" onClick={() => setDraft(empty)}>Clear all</button>
        <button className="ff-button" disabled={!count}>{count ? 'Show ' + countText(count) : 'No matches'}</button>
      </div>
    </form>
  </Dialog>;
}

export default function Search({ farms, filters, apply }) {
  const [focus, setFocus] = useState('');
  const { q, guests, budget, amenities, category, sort } = filters;
  const guestText = guests ? guests + (guests === '1' ? ' guest' : ' guests') : 'Add guests';
  const price = budget ? 'Up to ' + money(budget) : 'Any budget';
  const number = amenities.length + [guests, budget, sort].filter(Boolean).length;
  return <>
    <div className="ff-searchbar">
      <div className="ff-wrap ff-search-inner">
        <div className="ff-pill">
          <button className="ff-mobile-search" onClick={() => setFocus('where')}>
            <FiSearch /><span><b>{q || 'Search farmhouses'}</b><small>{price} · {guestText}</small></span>
          </button>
          <button className="ff-segment" onClick={() => setFocus('where')}><b>Where</b><span>{q || 'Search Lahore'}</span></button>
          <button className="ff-segment" onClick={() => setFocus('guests')}><b>Who</b><span>{guestText}</span></button>
          <button className="ff-segment" onClick={() => setFocus('budget')}><b>Price</b><span>{price}</span></button>
          <button className="ff-search-go" onClick={() => setFocus('where')} aria-label="Search farmhouses"><FiSearch /></button>
        </div>
        <button className="ff-filter-open" aria-label="Filters" onClick={() => setFocus('filters')}>
          <FiSliders /><span>Filters</span>{number > 0 && <b>{number}</b>}
        </button>
      </div>
    </div>
    <div className="ff-wrap ff-categories" aria-label="Farmhouse categories">
      {categories.map((label, i) => {
        const Icon = icons[i];
        const selected = (category || categories[0]) === label;
        return <button key={label} aria-pressed={selected} onClick={e => {
          e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' });
          apply({ ...filters, category: selected || !i ? '' : label });
        }}><Icon />{label}</button>;
      })}
    </div>
    {focus && <FilterSheet focus={focus} farms={farms} filters={filters} apply={apply} close={() => setFocus('')} />}
  </>;
}
