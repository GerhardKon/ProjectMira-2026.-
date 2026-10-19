#!/usr/bin/env python3
"""Build date-filterable, compressed GeoJSON shards from Cliopatria v0.1.3.

Usage:
  python3 frontend/scripts/buildCliopatriaBoundaries.py \
    .work/assets/cliopatria.geojson.zip \
    frontend/public/data/boundaries

The public files retain each source feature's FromYear/ToYear values. A shard
only narrows which features the browser needs to load; it does not interpolate
or invent borders. The frontend must still filter features for the exact year.
"""
from __future__ import annotations

import argparse
import gzip
import io
import json
import zipfile
from pathlib import Path
from typing import Any

SOURCE_VERSION = "v0.1.3"
SOURCE_DOI = "10.5281/zenodo.14714684"
SOURCE_RECORD = f"https://doi.org/{SOURCE_DOI}"
SOURCE_REPOSITORY = "https://github.com/Seshat-Global-History-Databank/cliopatria"
ARTICLE_DOI = "10.1038/s41597-025-04516-9"
ARTICLE_URL = f"https://doi.org/{ARTICLE_DOI}"
LICENSE_NAME = "Creative Commons Attribution 4.0 International (CC BY 4.0)"
LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/"

PROPERTY_KEYS = (
    "Name", "Type", "FromYear", "ToYear", "Area", "Wikipedia",
    "Wikidata", "SeshatID", "MemberOf", "Components",
)


def make_windows(start: int, end: int, step: int, prefix: str) -> list[dict[str, Any]]:
    windows = []
    lower = start
    while lower <= end:
        upper = min(lower + step - 1, end)
        if prefix == "bce":
            label = f"bce-{abs(lower):04d}-{abs(upper):04d}"
        else:
            label = f"ce-{lower:04d}-{upper:04d}"
        windows.append({"id": label, "validFrom": lower, "validTo": upper})
        lower = upper + 1
    return windows


def year_value(value: Any) -> int | None:
    if isinstance(value, bool) or value is None:
        return None
    try:
        return int(float(value))
    except (TypeError, ValueError, OverflowError):
        return None


def source_features(archive_path: Path) -> list[dict[str, Any]]:
    with zipfile.ZipFile(archive_path) as archive:
        candidates = [
            name for name in archive.namelist()
            if name.lower().endswith(".geojson") and "polities_only" in name.lower()
        ]
        if len(candidates) != 1:
            raise RuntimeError(
                "Expected exactly one '*polities_only*.geojson' entry in the source archive; "
                f"found {candidates!r}"
            )
        with archive.open(candidates[0]) as stream:
            payload = json.load(stream)
    if payload.get("type") != "FeatureCollection" or not isinstance(payload.get("features"), list):
        raise RuntimeError("Source entry is not a GeoJSON FeatureCollection")
    return payload["features"]


def gzip_json(destination: Path, payload: dict[str, Any]) -> int:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("wb") as raw:
        with gzip.GzipFile(fileobj=raw, mode="wb", compresslevel=6, mtime=0) as compressed:
            with io.TextIOWrapper(compressed, encoding="utf-8", newline="") as text:
                json.dump(payload, text, ensure_ascii=False, separators=(",", ":"))
    return destination.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Cliopatria source .geojson.zip")
    parser.add_argument("output", type=Path, help="frontend/public/data/boundaries output folder")
    args = parser.parse_args()

    if not args.archive.is_file():
        parser.error(f"source archive does not exist: {args.archive}")

    features = source_features(args.archive)
    windows = (
        make_windows(-3400, -1, 100, "bce")
        + make_windows(1, 1500, 50, "ce")
        + make_windows(1501, 1800, 25, "ce")
        + make_windows(1801, 2024, 10, "ce")
    )

    prepared: list[dict[str, Any]] = []
    total_bytes = 0
    valid_features = 0
    for feature in features:
        properties = feature.get("properties") or {}
        start = year_value(properties.get("FromYear"))
        end = year_value(properties.get("ToYear"))
        geometry = feature.get("geometry")
        if start is None or end is None or end < start or not geometry:
            continue
        valid_features += 1

    for window in windows:
        start = window["validFrom"]
        end = window["validTo"]
        shard_features = []
        for feature in features:
            properties = feature.get("properties") or {}
            feature_start = year_value(properties.get("FromYear"))
            feature_end = year_value(properties.get("ToYear"))
            geometry = feature.get("geometry")
            if (
                feature_start is None or feature_end is None or feature_end < feature_start
                or not geometry or feature_start > end or feature_end < start
            ):
                continue
            compact_properties = {
                key: properties[key] for key in PROPERTY_KEYS
                if key in properties and properties[key] is not None
            }
            shard_features.append({
                "type": "Feature",
                "geometry": geometry,
                "properties": compact_properties,
            })
        if not shard_features:
            continue
        shard_features.sort(key=lambda item: (
            str(item["properties"].get("Name", "")),
            year_value(item["properties"].get("FromYear")) or 0,
        ))
        filename = f"chunks/{window['id']}.geojson.gz"
        size = gzip_json(args.output / filename, {"type": "FeatureCollection", "features": shard_features})
        total_bytes += size
        prepared.append({
            "id": window["id"],
            "validFrom": start,
            "validTo": end,
            "file": filename,
            "featureCount": len(shard_features),
            "confidence": "approximate",
            "source": f"Cliopatria {SOURCE_VERSION}",
        })
        print(f"{window['id']}: {len(shard_features)} source rows, {size:,} compressed bytes")

    index = {
        "schemaVersion": 1,
        "coverageStart": -3400,
        "coverageEnd": 2024,
        "source": {
            "title": "Cliopatria: a geospatial database of world-wide political entities from 3400 BCE to 2024 CE",
            "authors": ["James S. Bennett et al."],
            "version": SOURCE_VERSION,
            "doi": SOURCE_DOI,
            "recordUrl": SOURCE_RECORD,
            "articleUrl": ARTICLE_URL,
            "repositoryUrl": SOURCE_REPOSITORY,
            "license": LICENSE_NAME,
            "licenseUrl": LICENSE_URL,
            "featureFilter": "POLITY records only (upstream polities_only GeoJSON)",
            "temporalModel": "Original inclusive FromYear/ToYear intervals are preserved and evaluated for the exact selected year.",
            "limitations": "An approximate digitization of historical maps with irregular source dates and scale. The source authors do not encode border uncertainty or territorial disputes. It is one scholarly reconstruction, not a definitive legal boundary record.",
        },
        "windows": prepared,
    }
    args.output.mkdir(parents=True, exist_ok=True)
    index_path = args.output / "index.json"
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    notice = f"""# Historical boundary data — attribution and limitations

MIRA's time-filtered boundary layer is derived from **Cliopatria**, the Seshat Global History Databank's GeoJSON of worldwide political entities (3400 BCE–2024 CE), release {SOURCE_VERSION}.

- **Authors:** James S. Bennett et al.
- **Data release:** [{SOURCE_DOI}]({SOURCE_RECORD})
- **Research article:** [Cliopatria: a geospatial database of world-wide political entities from 3400 BCE to 2024 CE]({ARTICLE_URL})
- **License:** [{LICENSE_NAME}]({LICENSE_URL})
- **Source repository:** {SOURCE_REPOSITORY}

## Changes made by MIRA

The upstream `polities_only` GeoJSON was partitioned into compressed temporal shards to keep map downloads small. Source geometries, names, and inclusive `FromYear`/`ToYear` validity values are preserved; the browser filters those source intervals for the exact selected year. No modern borders have been substituted, no gaps have been interpolated, and no new territorial outlines have been drawn.

## Historical caution

Cliopatria is one researched reconstruction digitized from historical maps whose dates and scales are irregular. The published methodology describes its historical boundaries as approximate and says territorial disputes and boundary uncertainty are not encoded in the dataset. An outline should therefore be read as an approximate representation from this source—not a precise or universally accepted statement of sovereignty. The period panel in MIRA repeats this warning and identifies the source.
"""
    (args.output / "ATTRIBUTION.md").write_text(notice, encoding="utf-8")

    source_index_bytes = index_path.stat().st_size
    print(
        f"Built {len(prepared)} time windows from {valid_features:,} source features; "
        f"compressed shards total {total_bytes:,} bytes; index {source_index_bytes:,} bytes."
    )


if __name__ == "__main__":
    main()
