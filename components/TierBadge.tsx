export default function TierBadge({ tier }: { tier: string }) {
  return (
    <span className={`tier-${tier} text-[10px] font-semibold px-1.5 py-0.5 rounded-md capitalize`}>
      {tier}
    </span>
  );
}
