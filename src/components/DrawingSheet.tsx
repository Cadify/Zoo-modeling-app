interface TableData {
  website: string
  timestamp?: string
  emailAddress?: string
  companyImage?: string
  frontViewImage?: string
  topViewImage?: string
  leftViewImage?: string
  widthDimension?: string
  heightDimension?: string
  depthDimension?: string
  scale: string
  companyName?: string
  productId?: string
  documentNumber?: string
  format?: string
  customer?: string
  product?: string
  drawing?: string
  sheet?: string
}

export const DrawingSheet = ({ tableData }: { tableData?: TableData }) => {
  const data = tableData || {
    website: '',
    timestamp: '',
    emailAddress: '',
    companyImage: '',
    frontViewImage: '',
    topViewImage: '',
    leftViewImage: '',
    widthDimension: '',
    heightDimension: '',
    depthDimension: '',
    scale: '',
    companyName: '',
    productId: '',
    documentNumber: '',
    format: '',
    customer: '',
    product: '',
    drawing: '',
    sheet: '',
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="420mm"
      height="297mm"
      viewBox="0 0 1190.550049 841.890015"
      version="1.1"
      className="max-w-full h-auto border border-chalkboard-30"
    >
      <title>
        Produksjon tegninger skeleton - sharpened borders, table cells, and
        margin labels
      </title>
      <desc>
        Clean A3 landscape drawing skeleton with sharpened border and table
        lines, plus 1-8 and A-F margin labels. All original content text
        removed.
      </desc>
      <rect
        x="0"
        y="0"
        width="1190.550049"
        height="841.890015"
        fill="#ffffff"
      />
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
        <line x1="1162.200" y1="28.390" x2="28.300" y2="28.390" />
        <line x1="1162.200" y1="813.590" x2="28.300" y2="813.590" />
        <line x1="28.300" y1="28.390" x2="28.300" y2="813.590" />
        <line x1="14.100" y1="827.790" x2="14.100" y2="773.790" />
        <line x1="33.300" y1="827.790" x2="14.100" y2="827.790" />
        <line x1="28.300" y1="681.790" x2="14.100" y2="681.790" />
        <line x1="170.000" y1="827.790" x2="170.000" y2="813.590" />
        <line x1="28.300" y1="551.390" x2="14.100" y2="551.390" />
        <line x1="14.100" y1="420.990" x2="28.300" y2="420.990" />
        <line x1="311.800" y1="827.790" x2="311.800" y2="813.590" />
        <line x1="453.500" y1="827.790" x2="453.500" y2="813.590" />
        <line x1="28.300" y1="290.590" x2="14.100" y2="290.590" />
        <line x1="28.300" y1="160.190" x2="14.100" y2="160.190" />
        <line x1="14.100" y1="66.190" x2="14.100" y2="14.190" />
        <line x1="14.100" y1="14.190" x2="36.900" y2="14.190" />
        <line x1="170.000" y1="28.390" x2="170.000" y2="14.190" />
        <line x1="311.800" y1="28.390" x2="311.800" y2="14.190" />
        <line x1="453.500" y1="28.390" x2="453.500" y2="14.190" />
        <line x1="1162.200" y1="813.590" x2="1162.200" y2="28.390" />
        <line x1="595.200" y1="827.790" x2="595.200" y2="813.590" />
        <line x1="737.000" y1="827.790" x2="737.000" y2="813.590" />
        <line x1="878.700" y1="827.790" x2="878.700" y2="813.590" />
        <line x1="1020.400" y1="827.790" x2="1020.400" y2="813.590" />
        <line x1="1176.300" y1="827.790" x2="1176.300" y2="772.390" />
        <line x1="1163.400" y1="827.790" x2="1176.300" y2="827.790" />
        <line x1="1176.300" y1="681.790" x2="1162.200" y2="681.790" />
        <line x1="1176.300" y1="551.390" x2="1162.200" y2="551.390" />
        <line x1="1162.200" y1="420.990" x2="1176.300" y2="420.990" />
        <line x1="595.200" y1="28.390" x2="595.200" y2="14.190" />
        <line x1="737.000" y1="28.390" x2="737.000" y2="14.190" />
        <line x1="878.700" y1="28.390" x2="878.700" y2="14.190" />
        <line x1="1176.300" y1="290.590" x2="1162.200" y2="290.590" />
        <line x1="1176.300" y1="160.190" x2="1162.200" y2="160.190" />
        <line x1="1020.400" y1="28.390" x2="1020.400" y2="14.190" />
        <line x1="1176.300" y1="73.290" x2="1176.300" y2="14.190" />
        <line x1="1176.300" y1="14.190" x2="1160.300" y2="14.190" />
        <line x1="385.500" y1="745.590" x2="385.500" y2="813.590" />
        <line x1="864.500" y1="779.590" x2="385.500" y2="779.590" />
        <line x1="640.600" y1="745.590" x2="640.600" y2="813.590" />
        <line x1="541.400" y1="745.590" x2="541.400" y2="779.590" />
        <line x1="754.000" y1="779.590" x2="754.000" y2="813.590" />
        <line x1="1162.200" y1="745.590" x2="385.500" y2="745.590" />
        <line x1="864.500" y1="745.590" x2="864.500" y2="813.590" />
        <line x1="819.200" y1="745.590" x2="819.200" y2="813.590" />
      </g>

      <g
        id="orthographic-views"
        fontFamily="Arial, Helvetica, sans-serif"
        fill="#000000"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        <rect
          x="180"
          y="250"
          width="260"
          height="330"
          fill="none"
          stroke="#000000"
        />
        <rect
          x="470"
          y="80"
          width="430"
          height="150"
          fill="none"
          stroke="#000000"
        />
        <rect
          x="470"
          y="250"
          width="430"
          height="330"
          fill="none"
          stroke="#000000"
        />

        <text x="310" y="270" fontSize="14">
          Left (PNG)
        </text>
        <text x="685" y="100" fontSize="14">
          Top (PNG)
        </text>
        <text x="685" y="270" fontSize="14">
          Front (PNG)
        </text>

        {data.leftViewImage ? (
          <image
            x="190"
            y="285"
            width="240"
            height="255"
            preserveAspectRatio="xMidYMid meet"
            href={data.leftViewImage}
          />
        ) : (
          <g>
            <rect
              x="190"
              y="285"
              width="240"
              height="255"
              fill="#f8f8f8"
              stroke="#999999"
              strokeDasharray="5,5"
            />
            <text x="310" y="410" fontSize="12" fill="#666666">
              Left view PNG
            </text>
          </g>
        )}

        {data.topViewImage ? (
          <image
            x="480"
            y="115"
            width="410"
            height="95"
            preserveAspectRatio="xMidYMid meet"
            href={data.topViewImage}
          />
        ) : (
          <g>
            <rect
              x="480"
              y="115"
              width="410"
              height="95"
              fill="#f8f8f8"
              stroke="#999999"
              strokeDasharray="5,5"
            />
            <text x="685" y="162" fontSize="12" fill="#666666">
              Top view PNG
            </text>
          </g>
        )}

        {data.frontViewImage ? (
          <image
            x="480"
            y="285"
            width="410"
            height="255"
            preserveAspectRatio="xMidYMid meet"
            href={data.frontViewImage}
          />
        ) : (
          <g>
            <rect
              x="480"
              y="285"
              width="410"
              height="255"
              fill="#f8f8f8"
              stroke="#999999"
              strokeDasharray="5,5"
            />
            <text x="685" y="410" fontSize="12" fill="#666666">
              Front view PNG
            </text>
          </g>
        )}

        <text x="685" y="566" fontSize="12">
          W: {data.widthDimension || '-'} | H: {data.heightDimension || '-'}
        </text>
        <text x="685" y="218" fontSize="12">
          W: {data.widthDimension || '-'} | D: {data.depthDimension || '-'}
        </text>
        <text x="310" y="566" fontSize="12">
          D: {data.depthDimension || '-'} | H: {data.heightDimension || '-'}
        </text>
      </g>

      <g
        id="margin-labels"
        fill="#000000"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="18"
        textAnchor="middle"
        dominantBaseline="middle"
        shapeRendering="geometricPrecision"
      >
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

      <g
        id="named-textboxes"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10"
        fill="#000000"
        textAnchor="start"
        dominantBaseline="hanging"
      >
        <desc>
          Named empty text placeholders for the title block. Fill each *_value
          tspan later; bounds are transparent and do not change the visible
          skeleton.
        </desc>
        <g
          id="textbox_website"
          data-field="Website"
          data-x="385.500"
          data-y="745.590"
          data-width="155.900"
          data-height="34.000"
        >
          <title>Website</title>
          <rect
            id="textbox_website_bounds"
            x="385.500"
            y="745.590"
            width="155.900"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_website_text"
            x="389.500"
            y="748.590"
            data-placeholder="Website"
          >
            <tspan data-cadify-field="textbox_website_value" fill="#c00000">
              {data.website}
            </tspan>
          </text>
          <text x="389.500" y="769.590" fontSize="10">
            Website
          </text>
        </g>
        <g
          id="textbox_timestamp"
          data-field="Timestamp"
          data-x="541.400"
          data-y="745.590"
          data-width="99.200"
          data-height="34.000"
        >
          <title>Timestamp</title>
          <rect
            id="textbox_timestamp_bounds"
            x="541.400"
            y="745.590"
            width="99.200"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_timestamp_text"
            x="545.400"
            y="748.590"
            data-placeholder="Timestamp"
          >
            <tspan data-cadify-field="textbox_timestamp_value" fill="#c00000">
              {data.timestamp}
            </tspan>
          </text>
          <text x="545.400" y="769.590" fontSize="10">
            Timestamp
          </text>
        </g>
        <g
          id="textbox_email_address"
          data-field="Email address"
          data-x="640.600"
          data-y="745.590"
          data-width="178.600"
          data-height="34.000"
        >
          <title>Email address</title>
          <rect
            id="textbox_email_address_bounds"
            x="640.600"
            y="745.590"
            width="178.600"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_email_address_text"
            x="644.600"
            y="748.590"
            data-placeholder="Email address"
          >
            <tspan
              data-cadify-field="textbox_email_address_value"
              fill="#c00000"
            >
              {data.emailAddress}
            </tspan>
          </text>
          <text x="644.600" y="769.590" fontSize="10">
            Email address
          </text>
        </g>
        <g
          id="textbox_scale"
          data-field="Scale"
          data-x="819.200"
          data-y="745.590"
          data-width="45.300"
          data-height="34.000"
        >
          <title>Scale</title>
          <rect
            id="textbox_scale_bounds"
            x="819.200"
            y="745.590"
            width="45.300"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_scale_text"
            x="823.200"
            y="748.590"
            data-placeholder="Scale"
          >
            <tspan data-cadify-field="textbox_scale_value" fill="#c00000">
              {data.scale}
            </tspan>
          </text>
          <text x="823.200" y="769.590" fontSize="10">
            Scale
          </text>
        </g>
        <g
          id="textbox_company_name"
          data-field="Company image"
          data-x="385.500"
          data-y="779.590"
          data-width="255.100"
          data-height="34.000"
        >
          <title>Company image</title>
          <rect
            id="textbox_company_name_bounds"
            x="385.500"
            y="779.590"
            width="255.100"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <image
            data-cadify-field="textbox_company_name_image"
            x="385.500"
            y="779.590"
            width="255.100"
            height="34.000"
            preserveAspectRatio="xMidYMid meet"
            href={data.companyImage || ''}
          />
        </g>
        <g
          id="textbox_product_id"
          data-field="Product id"
          data-x="640.600"
          data-y="779.590"
          data-width="113.400"
          data-height="34.000"
        >
          <title>Product id</title>
          <rect
            id="textbox_product_id_bounds"
            x="640.600"
            y="779.590"
            width="113.400"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_product_id_text"
            x="644.600"
            y="782.590"
            data-placeholder="Product id"
          >
            <tspan data-cadify-field="textbox_product_id_value" fill="#c00000">
              {data.productId}
            </tspan>
          </text>
          <text x="644.600" y="803.590" fontSize="10">
            Product number
          </text>
        </g>
        <g
          id="textbox_document_number"
          data-field="Document number"
          data-x="754.000"
          data-y="779.590"
          data-width="65.200"
          data-height="34.000"
        >
          <title>Document number</title>
          <rect
            id="textbox_document_number_bounds"
            x="754.000"
            y="779.590"
            width="65.200"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_document_number_text"
            x="758.000"
            y="782.590"
            data-placeholder="Document number"
          >
            <tspan
              data-cadify-field="textbox_document_number_value"
              fill="#c00000"
            >
              {data.documentNumber}
            </tspan>
          </text>
          <text x="758.000" y="803.590" fontSize="10">
            Document no.
          </text>
        </g>
        <g
          id="textbox_format"
          data-field="Format"
          data-x="819.200"
          data-y="779.590"
          data-width="45.300"
          data-height="34.000"
        >
          <title>Format</title>
          <rect
            id="textbox_format_bounds"
            x="819.200"
            y="779.590"
            width="45.300"
            height="34.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_format_text"
            x="823.200"
            y="782.590"
            data-placeholder="Format"
          >
            <tspan data-cadify-field="textbox_format_value" fill="#c00000">
              {data.format}
            </tspan>
          </text>
          <text x="823.200" y="803.590" fontSize="10">
            Format
          </text>
        </g>
        <g
          id="textbox_customer"
          data-field="Customer"
          data-x="864.500"
          data-y="745.590"
          data-width="297.700"
          data-height="17.000"
        >
          <title>Customer</title>
          <rect
            id="textbox_customer_bounds"
            x="864.500"
            y="745.590"
            width="297.700"
            height="17.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_customer_text"
            x="868.500"
            y="754.090"
            dominantBaseline="middle"
            data-placeholder="Customer"
          >
            <tspan>Customer: </tspan>
            <tspan data-cadify-field="textbox_customer_value" fill="#c00000">
              {data.customer}
            </tspan>
          </text>
        </g>
        <g
          id="textbox_product"
          data-field="Product"
          data-x="864.500"
          data-y="762.590"
          data-width="297.700"
          data-height="17.000"
        >
          <title>Product</title>
          <rect
            id="textbox_product_bounds"
            x="864.500"
            y="762.590"
            width="297.700"
            height="17.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_product_text"
            x="868.500"
            y="771.090"
            dominantBaseline="middle"
            data-placeholder="Product"
          >
            <tspan>Product: </tspan>
            <tspan data-cadify-field="textbox_product_value" fill="#c00000">
              {data.product}
            </tspan>
          </text>
        </g>
        <g
          id="textbox_drawing"
          data-field="Drawing"
          data-x="864.500"
          data-y="779.590"
          data-width="297.700"
          data-height="17.000"
        >
          <title>Drawing</title>
          <rect
            id="textbox_drawing_bounds"
            x="864.500"
            y="779.590"
            width="297.700"
            height="17.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_drawing_text"
            x="868.500"
            y="788.090"
            dominantBaseline="middle"
            data-placeholder="Drawing"
          >
            <tspan>Drawing: </tspan>
            <tspan data-cadify-field="textbox_drawing_value" fill="#c00000">
              {data.drawing}
            </tspan>
          </text>
        </g>
        <g
          id="textbox_sheet"
          data-field="Sheet"
          data-x="864.500"
          data-y="796.590"
          data-width="297.700"
          data-height="17.000"
        >
          <title>Sheet</title>
          <rect
            id="textbox_sheet_bounds"
            x="864.500"
            y="796.590"
            width="297.700"
            height="17.000"
            fill="none"
            stroke="none"
            pointerEvents="all"
          />
          <text
            id="textbox_sheet_text"
            x="868.500"
            y="805.090"
            dominantBaseline="middle"
            data-placeholder="Sheet"
          >
            <tspan>Side: </tspan>
            <tspan data-cadify-field="textbox_sheet_value" fill="#c00000">
              {data.sheet}
            </tspan>
          </text>
        </g>
      </g>
    </svg>
  )
}
