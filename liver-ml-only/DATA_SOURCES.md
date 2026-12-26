# Data provenance and source decisions

## Integrated source

UCI HCC Survival, DOI https://doi.org/10.24432/C5TS4S

Source page: https://archive.ics.uci.edu/dataset/423/hcc+survival

Download: https://archive.ics.uci.edu/static/public/423/hcc+survival.zip

Dataset citation: Santos, M., Abreu, P., Garcia-Laencina, P., Simao, A., & Carvalho, A. (2015). HCC Survival [Dataset]. UCI Machine Learning Repository.

Original study requested by the dataset authors: Miriam Seoane Santos, Pedro Henriques Abreu, Pedro J. Garcia-Laencina, Adelia Simao, Armando Carvalho. “A new cluster-based oversampling method for improving survival prediction of hepatocellular carcinoma patients.” Journal of Biomedical Informatics, 58, 49–59, 2015.

The repository licenses the dataset under Creative Commons Attribution 4.0 International: https://creativecommons.org/licenses/by/4.0/ . Original files are retained with attribution. This package is not endorsed by the dataset authors. Its new evaluation is not a reproduction of their published experiment.

Downloaded 16 October 2026. `data/source_manifest.json` records exact SHA-256 hashes. `download_data.py` can fetch and verify the same archive again.

## Transformations made here

- Original data bytes retained in `data/raw/`.
- The question-mark missing marker becomes NaN internally and blank cells in the named CSV.
- Assigned descriptive snake_case column names following original column order.
- Added local row IDs HCC-001 onward for auditing. These are generated references, not original hospital identifiers, and are excluded from features.
- Preserved original feature values and labels. No synthetic patients, oversampling or merging with the prior project dataset.
- Missing-value filling, robust scaling and category encoding are fitted inside each training pipeline.

## Source quality notes

The source description uses unusual unit labels/ranges for some variables, including albumin, leukocytes, platelets, total proteins and oxygen saturation. This package preserves the source values rather than inventing conversions or corrections. `data/feature_schema.csv` flags notable issues. These ambiguities require clinical/source clarification before collecting new inputs for practical use.

The original description file has RTF content despite its `.txt` extension. It is preserved unchanged; the feature schema is the convenient machine-readable reference.

## Other sources investigated, not integrated

| Source | Link | Why it was not appended |
|---|---|---|
| TCGA-LIHC / TCIA | https://www.cancerimagingarchive.net/collection/tcga-lihc/ | Imaging and linked clinical data require a separate matched cohort, feature extraction and outcome/censoring processing. Not the same clinical column schema. |
| UCI Cirrhosis Patient Survival Prediction | https://archive.ics.uci.edu/dataset/878/cirrhosis+patient+survival+prediction+dataset | Different disease population and censoring/transplantation statuses; cannot be relabelled as HCC one-year survival just to add rows. |

One compatible, documented dataset is integrated in this release. These other sources are research leads, not claimed training data.

Implementation guidance: https://scikit-learn.org/stable/common_pitfalls.html . The new pipeline follows the split-before-fitting approach; test records are excluded from model selection and learned preprocessing.
