# Varni Quotation Studio

Vite, React, TypeScript and Tailwind CSS quotation editor.

Run npm install, then npm run dev. Build with npm run build.

Customer information and quotation edits exist only in memory and are cleared on reload. Save branding stores business details and images only in this browser's localStorage. Resetting a quotation preserves branding.

PDFs use two A4 raster pages at 2x resolution so Gujarati shaping is preserved. Text in the PDF is not selectable. Overlong content is rejected before export, including footer overlaps. Prices are manually entered final amounts. No tax calculations or tax fields are included.

Original prices and equipment warranties are examples from the supplied reference and can be edited.
