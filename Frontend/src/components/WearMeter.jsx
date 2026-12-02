
const wearLevels = {
  'Like New': 1,
  Good: 2,
  Fair: 3,
};

export default function WearMeter({ condition }) {
  const wear = wearLevels[condition];

  return (
    <span className="wear-meter">
      <svg
        viewBox="0 0 80 22"
        width="80"
        height="22"
        role="img"
        aria-label={
          wear
            ? `${condition}: relative wear`
            : 'Wear unspecified'
        }
      >
        {[0, 1, 2].map((index) => {
          const filled = wear && index < wear;

          return (
            <path
              key={index}
              d={`M${4 + index * 26} 17 l2 -12 17 1 -1 12 Z`}
              fill={filled ? '#b9a58a' : 'transparent'}
              stroke="#b9a58a"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>

      <span>Wear</span>
    </span>
  );
}
