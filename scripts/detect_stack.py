#!/usr/bin/env python3
"""
Alamin kung anong klaseng project ang nasa sources/<name> at paano ito patakbuhin.

  python3 scripts/detect_stack.py <name>        (o buong path)

Hindi nito pinapatakbo ang project. Nagbibigay lang ito ng summary at mga mungkahing command
para mabasa ng AI agent at ng user bago mag-auto-demo.
"""
import json, os, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# Laragon install folder (override with LARAGON_ROOT, hal. kapag nasa D: drive)
LARAGON = Path(os.environ.get("LARAGON_ROOT", r"C:\laragon"))
LARAGON_HELP = "Laragon: right-click sa Laragon window (o sa icon sa system tray) → Tools → Path → Add Laragon to Path, tapos isara at buksan ulit ang VS Code. Tingnan ang docs/LARAGON.md."


def read(p: Path, limit=200_000):
    try:
        return p.read_text(encoding="utf-8", errors="ignore")[:limit]
    except Exception:
        return ""


def find(base: Path, pattern: str, depth=3):
    out = []
    for p in base.rglob(pattern):
        rel = p.relative_to(base)
        if len(rel.parts) <= depth and not any(x in rel.parts for x in ("node_modules", "vendor", ".git", "build", "dist")):
            out.append(p)
    return out


def env_value(base: Path, key: str):
    """Isang key lang ang binabasa sa .env (hal. APP_URL); hindi ipinapakita ang ibang laman."""
    for name in (".env", ".env.example"):
        m = re.search(rf"^{key}=(.*)$", read(base / name), re.M)
        if m and m.group(1).strip():
            return m.group(1).strip().strip('"').strip("'")
    return None


def laragon(base: Path, r: dict):
    """Laragon support: mga project sa laragon/www, .test URLs, at php/mysql sa PATH."""
    php_like = any(s.startswith(("Laravel", "PHP", "Plain PHP")) for s in r["stacks"])
    try:
        in_www = (LARAGON / "www").resolve() in base.resolve().parents
    except OSError:
        in_www = False
    app_url = env_value(base, "APP_URL")
    if in_www:
        host = base.name.lower()
        r["server"] = "Laragon"
        r["url"] = f"http://{host}.test"
        r["port"] = 80
        r["run"] = [c for c in r["run"] if not c.startswith(("php artisan serve", "php -S"))]
        r["run"].append(f"Laragon: i-click ang Start All, tapos buksan ang http://{host}.test (kung bagong folder: Stop → Start All para ma-reload)")
        r["notes"].append(f"Nasa Laragon www ang project: automatic ang URL na http://{host}.test (Laravel: nakaturo na sa public/).")
        if " " in base.name or "_" in base.name:
            r["notes"].append("May space o underscore sa folder name. Para gumana ang .test URL, mas mabuting palitan ng gitling (hal. elikas-system).")
    elif app_url and ".test" in app_url:
        r["server"] = "Laragon (hula, dahil .test ang APP_URL)"
        r["url"] = app_url
        r["notes"].append(f"Ang APP_URL ay {app_url}: malamang Laragon ito. Kung wala sa {LARAGON / 'www'}, puwede ring php artisan serve (http://127.0.0.1:8000).")
    elif php_like and LARAGON.exists():
        r["notes"].append(f"May Laragon sa laptop na ito. Puwedeng ilagay ang project sa {LARAGON / 'www' / base.name} para sa http://{base.name.lower()}.test (LARAGON.md).")
    if not r["url"] and r["port"]:
        r["url"] = "http://127.0.0.1:8000" if any(s.startswith("Laravel") for s in r["stacks"]) else f"http://localhost:{r['port']}"

    # php at mysql sa terminal
    if php_like:
        r["tools"]["php"] = shutil.which("php")
        if not r["tools"]["php"]:
            r["needs"].append("Hindi makita ang php sa terminal. " + (LARAGON_HELP if LARAGON.exists() else "I-install ang Laragon (https://laragon.org/download/), tapos " + LARAGON_HELP))
        if any("MySQL" in n for n in r["needs"]) or (base / "database").exists() or find(base, "*.sql", 3):
            r["tools"]["mysql"] = shutil.which("mysql")
            if not r["tools"]["mysql"]:
                r["needs"].append("Hindi makita ang mysql sa terminal (kailangan para mag-import ng .sql mula sa terminal). " + LARAGON_HELP + " Puwede ring gamitin ang Database button ng Laragon (HeidiSQL).")


def detect(base: Path):
    r = {"path": str(base), "stacks": [], "run": [], "port": None, "url": None, "server": None, "needs": [], "notes": [], "entry_points": [], "tools": {}}
    pkg = base / "package.json"
    if pkg.exists():
        data = json.loads(read(pkg) or "{}")
        deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
        scripts = data.get("scripts", {})
        for name, label, port in [("next", "Next.js", 3000), ("vite", "Vite", 5173), ("react-scripts", "Create React App", 3000),
                                  ("@angular/core", "Angular", 4200), ("nuxt", "Nuxt", 3000), ("express", "Express (Node)", 3000),
                                  ("vue", "Vue", 5173), ("react-native", "React Native (mobile)", None), ("expo", "Expo (mobile)", 8081),
                                  ("electron", "Electron (desktop)", None)]:
            if name in deps:
                r["stacks"].append(label)
                r["port"] = r["port"] or port
        r["run"].append("npm install")
        for s in ("dev", "start", "serve"):
            if s in scripts:
                r["run"].append(f"npm run {s}")
                break
        r["notes"].append(f"package.json scripts: {', '.join(scripts) or 'wala'}")
    if (base / "composer.json").exists():
        c = read(base / "composer.json")
        if "laravel/framework" in c:
            r["stacks"].append("Laravel (PHP)")
            r["run"] += ["composer install", "cp .env.example .env  (kung wala pang .env)", "php artisan key:generate",
                         "php artisan migrate --seed", "php artisan serve"]
            r["port"] = r["port"] or 8000
        else:
            r["stacks"].append("PHP (composer)")
    php_files = find(base, "*.php", 2)
    if php_files and not (base / "composer.json").exists():
        r["stacks"].append("Plain PHP (hal. XAMPP/WAMP)")
        r["run"].append("php -S localhost:8080   (o ilagay sa htdocs ng XAMPP)")
        r["port"] = r["port"] or 8080
        idx = [p for p in php_files if p.name in ("index.php", "login.php")]
        r["entry_points"] += [str(p.relative_to(base)) for p in idx]
    if (base / "manage.py").exists():
        r["stacks"].append("Django (Python)")
        r["run"] += ["pip install -r requirements.txt", "python manage.py migrate", "python manage.py runserver"]
        r["port"] = r["port"] or 8000
    elif (base / "app.py").exists() or (base / "main.py").exists():
        src = read(base / "app.py") + read(base / "main.py")
        if "flask" in src.lower():
            r["stacks"].append("Flask (Python)")
            r["run"] += ["pip install -r requirements.txt", "python app.py"]
            r["port"] = r["port"] or 5000
        elif "fastapi" in src.lower():
            r["stacks"].append("FastAPI (Python)")
            r["run"] += ["pip install -r requirements.txt", "uvicorn main:app --reload"]
            r["port"] = r["port"] or 8000
    if (base / "pubspec.yaml").exists():
        r["stacks"].append("Flutter")
        r["run"] += ["flutter pub get", "flutter run -d chrome   (web build para ma-record ng browser)"]
        r["notes"].append("Flutter: puwedeng i-demo sa browser kung naka-enable ang web support. Kung mobile-only, kailangan ng emulator o screen recording mula sa phone.")
    if find(base, "AndroidManifest.xml", 5) and "Flutter" not in r["stacks"] and not any("React Native" in s for s in r["stacks"]):
        r["stacks"].append("Android (native)")
        r["notes"].append("Native Android: hindi kayang i-record ng browser. Gumamit ng emulator screen recording o phone screen recording.")
    if not r["stacks"] and find(base, "index.html", 2):
        r["stacks"].append("Static HTML/CSS/JS")
        r["run"].append("python -m http.server 8080")
        r["port"] = 8080

    # needs
    env_ex = next((p for p in [base / ".env.example", base / ".env.sample"] if p.exists()), None)
    if env_ex:
        keys = re.findall(r"^([A-Z0-9_]+)=", read(env_ex), re.M)
        r["needs"].append(f".env (mula sa {env_ex.name}): {', '.join(keys[:15])}{'…' if len(keys) > 15 else ''}")
    sql = find(base, "*.sql", 3)
    if sql:
        r["needs"].append("Database import: " + ", ".join(str(p.relative_to(base)) for p in sql[:5]))
    blob = " ".join(read(p, 50_000) for p in [base / "package.json", base / "composer.json", base / ".env.example", base / "requirements.txt"] if p.exists())
    for kw, label in [("mysql", "MySQL / MariaDB"), ("pgsql", "PostgreSQL"), ("postgres", "PostgreSQL"), ("mongodb", "MongoDB"), ("firebase", "Firebase project / config"), ("supabase", "Supabase project")]:
        if kw in blob.lower() and label not in r["needs"]:
            r["needs"].append(label)
    laragon(base, r)
    readmes = find(base, "README*", 1)
    if readmes:
        r["notes"].append(f"Basahin: {readmes[0].relative_to(base)}")
    r["needs"].append("Test account (username/password) na puwedeng ipakita sa video. HUWAG gumamit ng totoong personal data.")
    return r


def main():
    if len(sys.argv) < 2:
        sys.exit("Usage: python3 scripts/detect_stack.py <name-in-sources | path>")
    arg = sys.argv[1]
    base = Path(arg) if Path(arg).exists() else ROOT / "sources" / arg
    if not base.exists():
        sys.exit(f"Walang folder: {base}")
    r = detect(base)
    print(json.dumps(r, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
