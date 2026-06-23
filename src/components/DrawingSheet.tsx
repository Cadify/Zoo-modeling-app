export const DrawingSheet = () => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-white overflow-auto p-4">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1190.550049 841.890015"
        version="1.1"
        className="max-w-full h-auto border border-chalkboard-30"
      >
        <title>Production Drawing - A3 Landscape</title>
        <desc>
          A3 landscape drawing skeleton with sharpened border and table lines,
          plus margin labels.
        </desc>
        <rect
          x="0"
          y="0"
          width="1190.550049"
          height="841.890015"
          fill="#ffffff"
        />

        {/* Border and grid lines */}
        <g
          id="linework"
          fill="none"
          stroke="#000000"
          strokeWidth="1.0"
          strokeLinecap="square"
          strokeLinejoin="miter"
          shapeRendering="crispEdges"
          vectorEffect="non-scaling-stroke"
        >
          {/* Outer border */}
          <line x1="1162.200" y1="28.390" x2="28.300" y2="28.390" />
          <line x1="1162.200" y1="813.590" x2="28.300" y2="813.590" />
          <line x1="28.300" y1="28.390" x2="28.300" y2="813.590" />
          <line x1="1162.200" y1="813.590" x2="1162.200" y2="28.390" />

          {/* Margin labels - left side */}
          <line x1="14.100" y1="827.790" x2="14.100" y2="773.790" />
          <line x1="33.300" y1="827.790" x2="14.100" y2="827.790" />
          <line x1="28.300" y1="681.790" x2="14.100" y2="681.790" />
          <line x1="28.300" y1="551.390" x2="14.100" y2="551.390" />
          <line x1="14.100" y1="420.990" x2="28.300" y2="420.990" />
          <line x1="28.300" y1="290.590" x2="14.100" y2="290.590" />
          <line x1="28.300" y1="160.190" x2="14.100" y2="160.190" />
          <line x1="14.100" y1="66.190" x2="14.100" y2="14.190" />

          {/* Margin labels - top */}
          <line x1="14.100" y1="14.190" x2="36.900" y2="14.190" />
          <line x1="170.000" y1="28.390" x2="170.000" y2="14.190" />
          <line x1="311.800" y1="28.390" x2="311.800" y2="14.190" />
          <line x1="453.500" y1="28.390" x2="453.500" y2="14.190" />
          <line x1="595.200" y1="28.390" x2="595.200" y2="14.190" />
          <line x1="737.000" y1="28.390" x2="737.000" y2="14.190" />
          <line x1="878.700" y1="28.390" x2="878.700" y2="14.190" />
          <line x1="1020.400" y1="28.390" x2="1020.400" y2="14.190" />

          {/* Margin labels - bottom */}
          <line x1="170.000" y1="827.790" x2="170.000" y2="813.590" />
          <line x1="311.800" y1="827.790" x2="311.800" y2="813.590" />
          <line x1="453.500" y1="827.790" x2="453.500" y2="813.590" />
          <line x1="595.200" y1="827.790" x2="595.200" y2="813.590" />
          <line x1="737.000" y1="827.790" x2="737.000" y2="813.590" />
          <line x1="878.700" y1="827.790" x2="878.700" y2="813.590" />
          <line x1="1020.400" y1="827.790" x2="1020.400" y2="813.590" />

          {/* Margin labels - right side */}
          <line x1="1176.300" y1="827.790" x2="1176.300" y2="772.390" />
          <line x1="1163.400" y1="827.790" x2="1176.300" y2="827.790" />
          <line x1="1176.300" y1="681.790" x2="1162.200" y2="681.790" />
          <line x1="1176.300" y1="551.390" x2="1162.200" y2="551.390" />
          <line x1="1162.200" y1="420.990" x2="1176.300" y2="420.990" />
          <line x1="1176.300" y1="290.590" x2="1162.200" y2="290.590" />
          <line x1="1176.300" y1="160.190" x2="1162.200" y2="160.190" />
          <line x1="1176.300" y1="73.290" x2="1176.300" y2="14.190" />
          <line x1="1176.300" y1="14.190" x2="1160.300" y2="14.190" />

          {/* Table area lines */}
          <line x1="385.500" y1="745.590" x2="385.500" y2="813.590" />
          <line x1="864.500" y1="779.590" x2="385.500" y2="779.590" />
          <line x1="640.600" y1="745.590" x2="640.600" y2="813.590" />
          <line x1="541.400" y1="745.590" x2="541.400" y2="779.590" />
          <line x1="754.000" y1="779.590" x2="754.000" y2="813.590" />
          <line x1="1162.200" y1="745.590" x2="385.500" y2="745.590" />
          <line x1="864.500" y1="745.590" x2="864.500" y2="813.590" />
          <line x1="819.200" y1="745.590" x2="819.200" y2="813.590" />
        </g>

        {/* Margin labels - numbers and letters */}
        <g
          id="margin-labels"
          fill="#000000"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="18"
          textAnchor="middle"
          dominantBaseline="middle"
          shapeRendering="geometricPrecision"
        >
          {/* Top numbers */}
          <text x="99.150" y="21.290">
            1
          </text>
          <text x="240.900" y="21.290">
            2
          </text>
          <text x="382.650" y="21.290">
            3
          </text>
          <text x="524.350" y="21.290">
            4
          </text>
          <text x="666.100" y="21.290">
            5
          </text>
          <text x="807.850" y="21.290">
            6
          </text>
          <text x="949.550" y="21.290">
            7
          </text>
          <text x="1091.300" y="21.290">
            8
          </text>

          {/* Bottom numbers */}
          <text x="99.150" y="820.690">
            1
          </text>
          <text x="240.900" y="820.690">
            2
          </text>
          <text x="382.650" y="820.690">
            3
          </text>
          <text x="524.350" y="820.690">
            4
          </text>
          <text x="666.100" y="820.690">
            5
          </text>
          <text x="807.850" y="820.690">
            6
          </text>
          <text x="949.550" y="820.690">
            7
          </text>
          <text x="1091.300" y="820.690">
            8
          </text>

          {/* Left letters */}
          <text x="21.200" y="94.290">
            A
          </text>
          <text x="21.200" y="225.390">
            B
          </text>
          <text x="21.200" y="355.790">
            C
          </text>
          <text x="21.200" y="486.190">
            D
          </text>
          <text x="21.200" y="616.590">
            E
          </text>
          <text x="21.200" y="747.690">
            F
          </text>

          {/* Right letters */}
          <text x="1169.250" y="94.290">
            A
          </text>
          <text x="1169.250" y="225.390">
            B
          </text>
          <text x="1169.250" y="355.790">
            C
          </text>
          <text x="1169.250" y="486.190">
            D
          </text>
          <text x="1169.250" y="616.590">
            E
          </text>
          <text x="1169.250" y="747.690">
            F
          </text>
        </g>
      </svg>
    </div>
  )
}
