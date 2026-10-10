# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Parquet + BasE91 compression pipeline for dense skill-data transport."""

try:
    import io

    import base91
    import pandas as pd
    import pyarrow as pa
    import pyarrow.parquet as pq
except ImportError as exc:  # pragma: no cover
    raise ImportError("Install pipeline extras: pip install -e .[pipeline]") from exc


def compress_parquet_to_base91(df: pd.DataFrame, zstd_level: int = 9) -> str:
    """Compress a DataFrame to a dense BasE91 string via Parquet/ZSTD."""
    table = pa.Table.from_pandas(df)
    sink = io.BytesIO()
    pq.write_table(
        table,
        sink,
        compression="ZSTD",
        compression_level=zstd_level,
        use_dictionary=True,
    )
    return base91.encode(sink.getvalue())


def read_base91_to_dataframe(encoded_text: str) -> pd.DataFrame:
    """Decode a BasE91 string back to a pandas DataFrame."""
    binary_data = base91.decode(encoded_text)
    source = io.BytesIO(binary_data)
    table = pq.read_table(source)
    return table.to_pandas()
