#!/usr/bin/env python3
"""숙소용 QR 코드 생성 — 배포된 가이드 URL을 담는다.

사용: python3 make_qr.py "https://kjs508077-commits.github.io/nldam-guide/" [출력경로]
기본 출력: downloads/<repo>-qr.png
"""
import sys
import pathlib

import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers.pil import RoundedModuleDrawer
from qrcode.image.styles.colormasks import SolidFillColorMask
from PIL import Image, ImageDraw, ImageFont

url = sys.argv[1] if len(sys.argv) > 1 else "https://kjs508077-commits.github.io/nldam-guide/"
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "downloads/nldam-guide-qr.png")

qr = qrcode.QRCode(
    version=None,
    error_correction=qrcode.constants.ERROR_CORRECT_Q,  # 25% 복원 — 인쇄/스티커 여유
    box_size=24,          # 고해상도(모듈 24px)
    border=4,
)
qr.add_data(url)
qr.make(fit=True)
img = qr.make_image(
    image_factory=StyledPilImage,
    module_drawer=RoundedModuleDrawer(),
    color_mask=SolidFillColorMask(back_color=(255, 255, 255), front_color=(31, 61, 46)),
).convert("RGB")

# 아래에 여백 + 안내 문구 (스캔 영역은 건드리지 않음)
w, h = img.size
pad = 60
canvas = Image.new("RGB", (w, h + pad + 90), (255, 255, 255))
canvas.paste(img, (0, 0))
draw = ImageDraw.Draw(canvas)
try:
    font = ImageFont.truetype("/workspace/fonts/youon/NotoSansKR-Bold.ttf", 44)
except Exception:
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
    except Exception:
        font = ImageFont.load_default()
text = "늘담스테이 · 게스트 가이드"
tw = draw.textlength(text, font=font)
draw.text(((w - tw) / 2, h + 34), text, fill=(31, 61, 46), font=font)

out.parent.mkdir(parents=True, exist_ok=True)
canvas.save(out, "PNG", optimize=True)
print(f"saved {out} ({canvas.size[0]}x{canvas.size[1]}) for {url}")
