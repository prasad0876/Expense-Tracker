export function FaultLine({ className = '', accent = false }) {
  return (
    <div className={`w-full overflow-hidden leading-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 12"
        preserveAspectRatio="none"
        className="w-full h-[10px]"
        fill="none"
      >
        <path
          d="M0 6 L92 6 L108 3 L124 8 L142 5 L235 5 L248 9 L262 4 L340 6 L410 6 L422 2 L438 9 L455 5 L560 5 L574 8 L586 3 L602 6 L720 6 L734 2 L750 8 L765 5 L890 5 L905 9 L918 4 L936 6 L1065 6 L1080 3 L1095 7 L1200 6"
          stroke={accent ? '#FF4800' : '#E0E0E0'}
          strokeOpacity={accent ? '0.45' : '0.2'}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
