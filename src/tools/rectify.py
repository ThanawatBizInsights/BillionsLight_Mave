# Straighten each product photo so its front label is an exact rectangle, keeping the housing above and below.
# Output: assets/products/front_<model>.png (canonical size, label rectangle at a fixed place).
import cv2, numpy as np, json, sys
P = '/home/user/BILLIONSLIGHT_RCBO_VIDEO/src/assets/products/'; R = '/home/user/BILLIONSLIGHT_RCBO_VIDEO/references/'
L = json.load(open(P + 'labels.json'))
S = 8                         # px per mm in the output
LW, LH = 46, 54               # label size in mm (approx., measured on the RCBO)
MX, MT, MB = 6, 26, 26        # margins around the label in mm: sides, top, bottom
W, H = (LW + 2 * MX) * S, (LH + MT + MB) * S
for k, v in L.items():
    lw, lh = (LW, LH) if k != 'BCH-115' else (LW, 51.5)
    h = int((lh + MT + MB) * S)
    src = np.float32(v['label'])
    dst = np.float32([[MX * S, MT * S], [(MX + lw) * S, MT * S], [(MX + lw) * S, (MT + lh) * S], [MX * S, (MT + lh) * S]])
    Hm = cv2.getPerspectiveTransform(src, dst)
    im = cv2.imread(R + v['file'])
    out = cv2.warpPerspective(im, Hm, (W, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    # cut the housing out along its outline (mm boxes measured on the straightened photos)
    def rr(a, x0, y0, x1, y1, r):
        x0, y0, x1, y1, r = [int(round(v * S)) for v in (x0, y0, x1, y1, r)]
        cv2.rectangle(a, (x0 + r, y0), (x1 - r, y1), 255, -1); cv2.rectangle(a, (x0, y0 + r), (x1, y1 - r), 255, -1)
        for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)): cv2.circle(a, (cx, cy), r, 255, -1, cv2.LINE_AA)
    a = np.zeros(out.shape[:2], np.uint8)
    if k == 'BCH-115': boxes = [(4, 19, 54, 85, 1.2), (9, 4, 51, 20.5, 2), (9, 83.5, 51, 103, 2)]
    else: boxes = [(3.5, 19, 54.5, 87, 1.2), (8, 1.5, 51, 20.5, 2), (8, 86, 51, 104.5, 2)]
    for b in boxes: rr(a, *b)
    a = cv2.GaussianBlur(a, (3, 3), 0)
    rgba = np.dstack([out, a]); cv2.imwrite(P + f'front_{k}.png', rgba)
    json.dump({'mm_w': LW + 2 * MX, 'mm_h': lh + MT + MB, 'boxes': boxes, 'label': [MX, MT, MX + lw, MT + lh]}, open(P + f'front_{k}.json', 'w'))
    print(k, rgba.shape)
