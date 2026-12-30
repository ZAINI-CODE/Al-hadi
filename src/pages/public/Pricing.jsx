export function startingRate(farm) {
  return Math.min(...Object.values(farm.pricing).filter(value => Number(value) > 0));
}

export function money(rate) {
  return Number(rate) > 0 && Number.isFinite(Number(rate))
    ? 'PKR ' + Number(rate).toLocaleString('en-PK') : 'On request';
}

export default function Pricing({ farm }) {
  return <dl className="ff-rates">
    {['morning', 'weekday', 'weekend'].map((key, i) => <div key={key}>
      <dt>{['Morning', 'Weekday evening / night', 'Weekend evening / night'][i]}</dt>
      <dd>{money(farm.pricing[key])}</dd>
    </div>)}
  </dl>;
}
