# Historical boundary data — attribution and limitations

MIRA's time-filtered boundary layer is derived from **Cliopatria**, the Seshat Global History Databank's GeoJSON of worldwide political entities (3400 BCE–2024 CE), release v0.1.3.

- **Authors:** James S. Bennett et al.
- **Data release:** [10.5281/zenodo.14714684](https://doi.org/10.5281/zenodo.14714684)
- **Research article:** [Cliopatria: a geospatial database of world-wide political entities from 3400 BCE to 2024 CE](https://doi.org/10.1038/s41597-025-04516-9)
- **License:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
- **Source repository:** https://github.com/Seshat-Global-History-Databank/cliopatria

## Changes made by MIRA

The upstream `polities_only` GeoJSON was partitioned into compressed temporal shards to keep map downloads small. Source geometries, names, and inclusive `FromYear`/`ToYear` validity values are preserved; the browser filters those source intervals for the exact selected year. No modern borders have been substituted, no gaps have been interpolated, and no new political boundaries have been drawn.

## Derived land/sea texture

The active 3D globe draws generalized continent silhouettes into a lightweight local `CanvasTexture`. This schematic is only a visual orientation aid: it is not a sourced coastline dataset, must not be interpreted as a precise land mask, and is not used to infer political boundaries or event coordinates.

`land-sea-mask.png` is a separate low-resolution derivative generated from the union of Cliopatria polygons active in 2024, with a generalized Antarctic silhouette for orientation. It is retained in the repository but is not loaded by the current scene. The source and CC BY 4.0 license above apply to that derivative; the live historical political outlines remain the dated Cliopatria features described above.

## Historical caution

Cliopatria is one researched reconstruction digitized from historical maps whose dates and scales are irregular. The published methodology describes its historical boundaries as approximate and says territorial disputes and boundary uncertainty are not encoded in the dataset. An outline should therefore be read as an approximate representation from this source—not a precise or universally accepted statement of sovereignty. The period panel in MIRA repeats this warning and identifies the source.
