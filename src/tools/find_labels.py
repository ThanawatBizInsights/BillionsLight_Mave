# Find the white front label of each breaker in the reference photos and print its 4 corners.
import cv2, numpy as np, sys, json
R = '/home/user/BILLIONSLIGHT_RCBO_VIDEO/references/'
jobs = {'BRO-16': ('photo_chang_rcbo_BRO-16_20_32.jpg', (0, 850, 560, 1800)),
        'BRO-20': ('photo_chang_rcbo_BRO-16_20_32.jpg', (520, 850, 1000, 1800)),
        'BRO-32': ('photo_chang_rcbo_BRO-16_20_32.jpg', (990, 830, 1500, 1800)),
        'BCH-115': ('photo_chang_safety_breaker_15A_BCH-115.jpg', (290, 770, 745, 1300))}
out = {}
for k, (f, (x0, y0, x1, y1)) in jobs.items():
    im = cv2.imread(R + f); sub = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 2] > 165) & (hsv[..., 1] < 60)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    i = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); comp = (lab == i).astype(np.uint8) * 255
    cs, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); c = max(cs, key=cv2.contourArea)
    hull = cv2.convexHull(c)
    for eps in np.linspace(0.01, 0.1, 40):
        ap = cv2.approxPolyDP(hull, eps * cv2.arcLength(hull, True), True)
        if len(ap) == 4: break
    p = ap.reshape(-1, 2).astype(float) + [x0, y0]
    s = p.sum(1); d = p[:, 1] - p[:, 0]
    q = [p[np.argmin(s)], p[np.argmin(d)], p[np.argmax(s)], p[np.argmax(d)]]   # TL, TR, BR, BL
    out[k] = {'file': f, 'label': [list(map(float, v)) for v in q]}
    print(k, len(ap), [tuple(map(int, v)) for v in q])
json.dump(out, open(sys.argv[1], 'w'), indent=1)
