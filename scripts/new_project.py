#!/usr/bin/env python3
"""Новый ролик из набора: копирует assets/kit, создаёт папки, фактуры, звуки, шрифты и ставит зависимости.

python new_project.py <папка_роликов> <имя> [--sans Geologica --serif Piazzolla --display Piazzolla --arabic Amiri]
                      [--node-modules <путь к node_modules соседнего ролика>] [--no-install]

Структура:
  img/            картинки как пришли (с серым фоном)
  public/people   вырезанные позы героя        public/obj  вырезанные предметы
  public/art      фактуры-холсты (silk_*.jpg)   public/sfx  синтезированные тихие эффекты
  public/audio    voice.wav после prep_voice     public/fonts шрифты
  audio_src/      исходная озвучка и w.json      out/        стоп-кадры и листы
"""
import argparse, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("root")
ap.add_argument("name")
ap.add_argument("--sans", default="Geologica")
ap.add_argument("--serif", default="Piazzolla")
ap.add_argument("--display", default="")
ap.add_argument("--arabic", default="Amiri")
ap.add_argument("--node-modules", default="")
ap.add_argument("--no-install", action="store_true")
a = ap.parse_args()

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dest = os.path.join(os.path.abspath(a.root), a.name)
if os.path.exists(dest):
    sys.exit(f"уже существует: {dest}")
shutil.copytree(os.path.join(SKILL, "assets", "kit"), dest)
for d in ["img", "public/people", "public/obj", "public/art", "public/sfx", "public/audio", "public/music", "audio_src", "out"]:
    os.makedirs(os.path.join(dest, d), exist_ok=True)

pkg = os.path.join(dest, "package.json")
s = open(pkg, encoding="utf8").read().replace('"name": "reel"', f'"name": "{a.name.lower()}"')
open(pkg, "w", encoding="utf8").write(s)

py = sys.executable
run = lambda *args: subprocess.run([py, "-X", "utf8", *args], check=True)
run(os.path.join(SKILL, "scripts", "silk.py"), os.path.join(dest, "public", "art"))
run(os.path.join(SKILL, "scripts", "gen_sfx.py"), os.path.join(dest, "public", "sfx"))
display = a.display or a.serif
try:
    run(os.path.join(SKILL, "scripts", "get_fonts.py"), dest, "--sans", a.sans, "--serif", a.serif, "--display", display, "--arabic", a.arabic)
except subprocess.CalledProcessError:
    print("! шрифты не скачались — ролик пойдёт на системных; повторите scripts/get_fonts.py позже")
brand = os.path.join(dest, "src", "brand.ts")
b = open(brand, encoding="utf8").read()
b = b.replace('fonts: { sans: "Geologica", serif: "Piazzolla", display: "Piazzolla", arabic: "Amiri" }', f'fonts: {{ sans: "{a.sans}", serif: "{a.serif}", display: "{display}", arabic: "{a.arabic}" }}')
open(brand, "w", encoding="utf8").write(b)

nm = os.path.join(dest, "node_modules")
if a.node_modules:
    src = os.path.abspath(a.node_modules)
    if os.name == "nt":
        subprocess.run(["cmd", "/c", "mklink", "/J", nm, src], check=True, capture_output=True)
    else:
        os.symlink(src, nm)
    print("node_modules →", src)
elif not a.no_install:
    subprocess.run("npm install", cwd=dest, shell=True, check=True)

print(f"\nготово: {dest}\n  предпросмотр: cd \"{dest}\" && npx remotion studio --no-open")
