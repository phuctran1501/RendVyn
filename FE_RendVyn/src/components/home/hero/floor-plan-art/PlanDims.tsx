// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).

export function FloorPlanDims() {
  return (
    <>
      <g fill="none" stroke="#5A6773" strokeWidth="1.300">
        <path d="M0 -29v10M0 -24H420M420 -29v10" />
        <path d="M-31 0h10M-26 0V320M-31 320h10" />
        <path d="M205 236h10M210 236V320M205 320h10" />
      </g>
      <g>
        <text
          x="210"
          y="-27"
          fontFamily="Be Vietnam Pro, sans-serif"
          fontWeight="600"
          fontSize="13"
          textAnchor="middle"
          fill="#1C2730"
          stroke="#fff"
          strokeWidth="4"
          paintOrder="stroke"
        >
          420 cm
        </text>
        <text
          x="-26"
          y="164"
          transform="rotate(-90 -26 160)"
          fontFamily="Be Vietnam Pro, sans-serif"
          fontWeight="600"
          fontSize="13"
          textAnchor="middle"
          fill="#1C2730"
          stroke="#fff"
          strokeWidth="4"
          paintOrder="stroke"
        >
          320 cm
        </text>
        <text
          x="256"
          y="292"
          fontFamily="Be Vietnam Pro, sans-serif"
          fontWeight="600"
          fontSize="13"
          textAnchor="middle"
          fill="#1C2730"
          stroke="#fff"
          strokeWidth="4"
          paintOrder="stroke"
        >
          Lối đi 85 cm
        </text>
      </g>
    </>
  );
}
