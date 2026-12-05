# TECH-ISSUE-001 Excel-to-CSV conversion package

## Conversion scope
- XLSX archive entries found (including embedded ZIP): 15
- Unique XLSX byte contents: 12
- Every worksheet from each unique workbook was exported as a separate CSV.
- CSV encoding: UTF-8 with BOM (`utf-8-sig`) for spreadsheet compatibility.
- The original worksheet cell grid was exported without adding a header row or index.
- Blank cells remain empty fields.
- All original workbook paths and SHA-256 digests are recorded in `conversion_manifest.csv`.

## Important limitations
- CSV preserves cell values, not Excel formatting, formulas as executable workbook logic, charts, comments, validation rules, or multiple-sheet workbook behavior.
- No formula cells, hidden worksheets, or merged-cell ranges were found in the inspected workbooks.
- Duplicate XLSX files with identical bytes are exported once; all original archive locations are mapped to the same CSV export paths in the manifest.
- The original XLSX files are not modified; this package contains CSV exports and the conversion manifest.

## File organization
- `csv_exports/` mirrors the source archive folders where practical.
- Each worksheet is a separate CSV named `<workbook-stem>__<worksheet-name>.csv`.
- `conversion_manifest.csv` maps original XLSX entries to the exported CSV files.
