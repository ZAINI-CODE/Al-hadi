import { TIME_SLOTS, rateFor, NIGHT_EXTRA } from '../../services/constants';
import { startingRate } from './directory';

export function money(rate) {
  return Number(rate) > 0 && Number.isFinite(Number(rate))
    ? 'PKR ' + Number(rate).toLocaleString('en-PK') : 'On request';
}

const periods = {
  morning: 'Morning', weekday: 'Weekday evening / night', weekend: 'Weekend evening / night',
  event: 'Per event', day: 'Per day', night: 'Per night'
};

export function Price({ farm }) {
  const rate = startingRate(farm);
  const period = Object.keys(periods).find(key => Number(farm.pricing[key]) === rate);
  return <span className="ff-price">
    <strong>{Number.isFinite(rate) && 'From '}{money(rate)}</strong>
    {farm.pricing.evening ? ' per slot' : ['event', 'day', 'night'].includes(period) && ' ' + periods[period].toLowerCase()}
  </span>;
}

export default function Pricing({ farm }) {
  if (farm.pricing.evening) return <>
    <dl className="ff-rates ff-slot-rates">
      {Object.entries(TIME_SLOTS).map(([key, slot]) => <div key={key}>
        <dt><strong>{slot.label}</strong><small>{slot.timing}</small></dt>
        <dd>{money(rateFor(farm.pricing, key))}</dd>
      </div>)}
    </dl>
    <p>Night starts at midnight on your selected date. Its price includes the extra {money(NIGHT_EXTRA)}.</p>
  </>;
  const known = Object.keys(periods).filter(key => Number(farm.pricing[key]) > 0);
  if (!known.length) return <p>Rates on request</p>;
  return <dl className="ff-rates">
    {known.map(key => <div key={key}>
      <dt>{periods[key]}</dt>
      <dd>{['event', 'day', 'night'].includes(key) && 'From '}{money(farm.pricing[key])}</dd>
    </div>)}
  </dl>;
}
