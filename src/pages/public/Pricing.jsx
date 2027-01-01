export function startingRate(farm) {
  return Math.min(...Object.values(farm.pricing).filter(value => Number(value) > 0));
}

export function money(rate) {
  return Number(rate) > 0 && Number.isFinite(Number(rate))
    ? 'PKR ' + Number(rate).toLocaleString('en-PK') : 'On request';
}

const periods = {
  morning: 'Morning', weekday: 'Weekday evening / night', weekend: 'Weekend evening / night',
  event: 'Per event', day: 'Per day', night: 'Per night'
};

export function rateLabel(farm) {
  const rate = startingRate(farm);
  const period = Object.keys(periods).find(key => Number(farm.pricing[key]) === rate);
  return ['event', 'day', 'night'].includes(period) ? 'From · ' + periods[period].toLowerCase() : 'From';
}

export default function Pricing({ farm }) {
  const known = Object.keys(periods).filter(key => Number(farm.pricing[key]) > 0);
  if (!known.length) return <p>Rates on request</p>;
  return <dl className="ff-rates">
    {known.map(key => <div key={key}>
      <dt>{periods[key]}</dt>
      <dd>{['event', 'day', 'night'].includes(key) && 'From '}{money(farm.pricing[key])}</dd>
    </div>)}
  </dl>;
}
