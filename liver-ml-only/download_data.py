"""Optional re-download with source checksum verification; bundled data already works offline."""
import hashlib
import io
import json
import urllib.request
import zipfile
from hccml.data import ROOT

if __name__=='__main__':
    manifest=json.loads((ROOT/'data/source_manifest.json').read_text())
    with urllib.request.urlopen(manifest['url'],timeout=60) as response:
        blob=response.read()
    if hashlib.sha256(blob).hexdigest()!=manifest['sha256_zip']:
        raise SystemExit('Upstream ZIP changed. Review the source manually; existing files were not overwritten.')
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        data=z.read('hcc-survival/hcc-data.txt')
        description=z.read('hcc-survival/hcc-description.txt')
    if hashlib.sha256(data).hexdigest()!=manifest['sha256_data']:
        raise SystemExit('Data checksum mismatch; existing files were not overwritten.')
    (ROOT/'data/raw/uci_hcc_original.zip').write_bytes(blob)
    (ROOT/'data/raw/hcc-data.txt').write_bytes(data)
    (ROOT/'data/raw/hcc-description.txt').write_bytes(description)
    print('Verified original source files downloaded successfully.')
