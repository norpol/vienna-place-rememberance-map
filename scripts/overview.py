"""Reproduce the small, attributed offline map extent used on first load."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

def tile(args):
    layer, z, y, x = args
    if layer == "1938" and z == 11 and (x == 1119 or y == 712):
        return
    source, ext = ("wmts/lb1938/grau","jpeg") if layer=="1938" else ("basemap/bmapgrau/normal","png")
    dest = Path(f"public/overview/{layer}/{z}/{y}/{x}.{ext}")
    if dest.exists():
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    data = subprocess.check_output(["curl","-fsSL","--retry","3","--max-time","30",
        f"https://maps.wien.gv.at/{source}/google3857/{z}/{y}/{x}.{ext}"])
    assert data.startswith((b"\x89PNG",b"\xff\xd8"))
    dest.write_bytes(data)

if __name__ == "__main__":
    with ThreadPoolExecutor(4) as pool:
        for z,top,left,rows,cols in [(13,2837,4464,7,9), (12,1417,2231,7,7), (11,708,1115,5,5)]:
            list(pool.map(tile, ((layer,z,y,x) for layer in ("modern","1938")
                    for y in range(top,top+rows) for x in range(left,left+cols))))
