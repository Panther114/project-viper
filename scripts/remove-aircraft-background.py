"""
Remove solid / soft-studio backgrounds from aircraft PNGs.

Hybrid matte (avoids rembg pale-metal holes AND classic soft-shadow leftovers):
  1. Composite existing alpha onto white (re-process safe)
  2. Classic edge-connected near-white = trusted exterior
  3. rembg hard-cut may expand that exterior (floor shadows) but only
     inside a dilated band around classic exterior — never carves interiors
  4. Soft light-gray only becomes bg if rembg also agrees
  5. Keep largest component + nearby gear; tight crop
"""
from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1] / "public" / "aircraft"
_SESSION = None


def session():
    global _SESSION
    if _SESSION is None:
        _SESSION = new_session("isnet-general-use")
    return _SESSION


def load_bgr_on_white(path: Path) -> np.ndarray:
    raw = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    if raw is None:
        raise RuntimeError(f"Unable to read {path}")
    if raw.ndim == 2:
        return cv2.cvtColor(raw, cv2.COLOR_GRAY2BGR)
    if raw.shape[2] == 3:
        return raw
    bgr = raw[:, :, :3].astype(np.float32)
    alpha = raw[:, :, 3:4].astype(np.float32) / 255.0
    white = np.full_like(bgr, 255.0)
    return (bgr * alpha + white * (1.0 - alpha)).astype(np.uint8)


def edge_connected(candidate: np.ndarray) -> np.ndarray:
    cand = candidate.astype(np.uint8)
    _, labels, _, _ = cv2.connectedComponentsWithStats(cand, 8)
    if labels.max() == 0:
        return np.zeros(candidate.shape, dtype=bool)
    edge_ids = np.unique(
        np.concatenate([labels[0, :], labels[-1, :], labels[:, 0], labels[:, -1]])
    )
    edge_ids = edge_ids[edge_ids != 0]
    return np.isin(labels, edge_ids)


def build_background(bgr: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    sat = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[:, :, 1]

    # Trusted exterior: pure / near-white studio backdrop only
    strict = edge_connected((gray > 228) & (sat < 24))

    # rembg hard-cut (optional assist)
    rembg_bg = np.zeros(gray.shape, dtype=bool)
    try:
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        out = remove(Image.fromarray(rgb), session=session(), alpha_matting=False)
        rembg_bg = np.array(out)[:, :, 3] < 128
    except Exception as exc:  # noqa: BLE001
        print(f"  rembg assist skipped: {exc}")

    # rembg may only expand near classic exterior (kills floor shadow, not metal)
    band = cv2.dilate(strict.astype(np.uint8), np.ones((71, 71), np.uint8), 1).astype(bool)
    bg = strict | (rembg_bg & band)

    # Soft gray only counts as bg when rembg also says bg (shadow, not pale panel)
    soft = edge_connected((gray > 188) & (sat < 32))
    bg |= soft & rembg_bg

    return bg


def finalize_alpha(fg: np.ndarray) -> np.ndarray:
    binary = fg.astype(np.uint8)
    closed = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8), iterations=1)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(closed, 8)
    if n <= 1:
        return np.where(fg, 255, 0).astype(np.uint8)

    main = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    mx = int(stats[main, cv2.CC_STAT_LEFT])
    my = int(stats[main, cv2.CC_STAT_TOP])
    mw = int(stats[main, cv2.CC_STAT_WIDTH])
    mh = int(stats[main, cv2.CC_STAT_HEIGHT])
    keep = labels == main

    for i in range(1, n):
        if i == main:
            continue
        area = int(stats[i, cv2.CC_STAT_AREA])
        if area < 90:
            continue
        cx = int(stats[i, cv2.CC_STAT_LEFT] + stats[i, cv2.CC_STAT_WIDTH] // 2)
        cy = int(stats[i, cv2.CC_STAT_TOP] + stats[i, cv2.CC_STAT_HEIGHT] // 2)
        if mx - 90 <= cx <= mx + mw + 90 and my - 90 <= cy <= my + mh + 90:
            keep |= labels == i

    return np.where(keep, 255, 0).astype(np.uint8)


def crop_rgba(bgr: np.ndarray, alpha: np.ndarray, margin: int = 14) -> np.ndarray:
    ys, xs = np.where(alpha > 0)
    if len(xs) == 0:
        raise RuntimeError("No aircraft foreground found")
    y0 = max(0, int(ys.min()) - margin)
    y1 = min(bgr.shape[0], int(ys.max()) + margin + 1)
    x0 = max(0, int(xs.min()) - margin)
    x1 = min(bgr.shape[1], int(xs.max()) + margin + 1)
    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = alpha
    return rgba[y0:y1, x0:x1]


def remove_background(path: Path) -> None:
    bgr = load_bgr_on_white(path)
    bg = build_background(bgr)
    alpha = finalize_alpha(~bg)
    if not alpha.any():
        raise RuntimeError(f"No aircraft foreground found in {path.name}")
    cropped = crop_rgba(bgr, alpha, margin=14)
    if not cv2.imwrite(str(path), cropped, [cv2.IMWRITE_PNG_COMPRESSION, 3]):
        raise RuntimeError(f"Unable to write {path}")


def main() -> None:
    files = sorted(f for f in ROOT.glob("*.png") if f.stat().st_size > 1024)
    ok = 0
    errors: list[str] = []
    for i, file in enumerate(files, 1):
        try:
            remove_background(file)
            ok += 1
            print(f"[{i}/{len(files)}] {file.name}", flush=True)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{file.name}: {exc}")
            print(f"[{i}/{len(files)}] FAIL {file.name}: {exc}", flush=True)
    print(f"Processed {ok}/{len(files)} aircraft images")
    if errors:
        print("Failures:")
        for line in errors:
            print(" ", line)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
