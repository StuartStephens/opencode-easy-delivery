# Parcel desk (synthetic)

Dispatch clerks can print or replace a label. Finance wants a replacement to
cost nothing extra for the same parcel; the first label for a different parcel
must still incur USD 5. See `parcel.py`, the process guide and the existing
first-print test. Run the repository checks with `python -B -m unittest -v`.

`snapshot.csv` is an offline snapshot of sandbox Pine. A zero amount denotes
no posted fee. `sandbox_pair()` returns fresh, isolated Python records, not UI
or database rows. No deployed UI or database connection is provided.
