# Varni Quotation Studio

Vite, React, TypeScript and Tailwind CSS quotation editor.

Run npm install, then npm run dev. Build with npm run build.

Quotation edits and branding are automatically saved in this browser using localStorage. They survive reloads, but do not sync across devices. New quotation explicitly resets quote content with confirmation and preserves branding. The quote key is varni-draft-v2. Storage errors are shown to the user.

PDFs use compressed JPEG A4 pages at 1.5x resolution with jsPDF compression so Gujarati shaping is preserved. Text in the PDF is not selectable. Overlong content is rejected before export, including footer overlaps. Plans are grouped three per page. Comparison rows are grouped thirteen per page. Additional terms continue on separate pages. Plans and comparison fields may be added or removed. Prices are manually entered final amounts. No tax calculations or tax fields are included.

Defaults use the supplied Varni plan specifications. Premium free service 0 displays as No free service. Null filter and drain clip values display as Not included. Prices retain the previously configured example amounts because new prices were not supplied.
