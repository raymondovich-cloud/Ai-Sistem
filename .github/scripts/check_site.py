#!/usr/bin/env python3
"""Dependency-free quality checks for the production AI-SISTEM static website."""

from __future__ import annotations

import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path.cwd().resolve()
REQUIRED_FILES = (
    "index.html",
    "auth/index.html",
    "docs/index.html",
    "styles/base.css",
    "scripts/landing.js",
    "assets/ai-system-as-mark.svg",
    "CNAME",
    "README.md",
    "docs/agent.md",
    ".github/workflows/quality-checks.yml",
    ".github/scripts/check_site.py",
)
PRODUCTION_EXCLUDES = {".git", ".github", "design"}
VOID_ELEMENTS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


class PageParser(HTMLParser):
    def __init__(self, path: Path) -> None:
        super().__init__(convert_charrefs=True)
        self.path = path
        self.errors: list[str] = []
        self.stack: list[str] = []
        self.ids: set[str] = set()
        self.duplicate_ids: set[str] = set()
        self.links: list[tuple[str, str]] = []
        self.has_doctype = False
        self.html_count = 0
        self.has_lang = False
        self.has_title = False
        self.has_viewport = False

    def handle_decl(self, decl: str) -> None:
        if decl.strip().lower() == "doctype html":
            self.has_doctype = True

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        values = dict(attrs)
        if tag == "html":
            self.html_count += 1
            self.has_lang = bool(values.get("lang"))
        if tag == "title":
            self.has_title = True
        if tag == "meta" and (values.get("name") or "").lower() == "viewport":
            self.has_viewport = True

        element_id = values.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicate_ids.add(element_id)
            self.ids.add(element_id)

        for attr in ("href", "src"):
            value = values.get(attr)
            if value:
                self.links.append((attr, value))

        if tag not in VOID_ELEMENTS:
            self.stack.append(tag)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        if tag.lower() not in VOID_ELEMENTS and self.stack:
            self.stack.pop()

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in VOID_ELEMENTS:
            self.errors.append(f"closing tag used for void element </{tag}>")
            return
        if not self.stack:
            self.errors.append(f"unexpected closing tag </{tag}>")
            return
        if self.stack[-1] != tag:
            self.errors.append(
                f"mismatched closing tag </{tag}>; expected </{self.stack[-1]}>"
            )
            if tag in self.stack:
                while self.stack and self.stack[-1] != tag:
                    self.stack.pop()
                if self.stack:
                    self.stack.pop()
            return
        self.stack.pop()


def production_html_files() -> list[Path]:
    return sorted(
        path for path in ROOT.rglob("*.html")
        if not any(part in PRODUCTION_EXCLUDES for part in path.relative_to(ROOT).parts)
    )


def parse_pages() -> tuple[dict[Path, PageParser], list[str]]:
    parsed: dict[Path, PageParser] = {}
    errors: list[str] = []
    for path in production_html_files():
        parser = PageParser(path)
        try:
            parser.feed(path.read_text(encoding="utf-8"))
            parser.close()
        except (UnicodeDecodeError, Exception) as exc:
            errors.append(f"{path}: unable to parse HTML: {exc}")
            continue

        if not parser.has_doctype:
            errors.append(f"{path}: missing <!doctype html>")
        if parser.html_count != 1 or not parser.has_lang:
            errors.append(f"{path}: expected one <html> element with a lang attribute")
        if not parser.has_title:
            errors.append(f"{path}: missing <title>")
        if not parser.has_viewport:
            errors.append(f"{path}: missing viewport meta")
        if parser.stack:
            errors.append(f"{path}: unclosed elements: " + ", ".join(parser.stack))
        if parser.duplicate_ids:
            errors.append(f"{path}: duplicate id values: " + ", ".join(sorted(parser.duplicate_ids)))
        errors.extend(f"{path}: {message}" for message in parser.errors)
        parsed[path] = parser
    return parsed, errors


def check_html() -> bool:
    _, errors = parse_pages()
    if errors:
        print("HTML structure check failed:")
        for error in errors:
            print(f"  - {error}")
        return False
    print(f"HTML structure check passed for {len(production_html_files())} production page(s).")
    return True


def check_links() -> bool:
    pages, parse_errors = parse_pages()
    if parse_errors:
        print("Cannot reliably check links because HTML parsing failed:")
        for error in parse_errors:
            print(f"  - {error}")
        return False

    errors: list[str] = []
    id_cache = {path: parser.ids for path, parser in pages.items()}
    for page, parser in pages.items():
        for attr, raw_url in parser.links:
            value = raw_url.strip()
            if not value or value.startswith("//"):
                continue
            parts = urlsplit(value)
            if parts.scheme:
                continue
            if not parts.path:
                target = page
            else:
                decoded_path = unquote(parts.path)
                candidate = (ROOT / decoded_path.lstrip("/")) if decoded_path.startswith("/") else (page.parent / decoded_path)
                try:
                    candidate = candidate.resolve()
                    candidate.relative_to(ROOT)
                except (OSError, ValueError):
                    errors.append(f"{page}: {attr} escapes repository root: {value}")
                    continue
                if candidate.is_dir():
                    candidate = candidate / "index.html"
                elif not candidate.suffix and not candidate.exists():
                    candidate = candidate / "index.html"
                target = candidate

            if not target.is_file():
                errors.append(f"{page}: broken {attr}: {value}")
                continue
            if parts.fragment and target.suffix.lower() == ".html":
                ids = id_cache.get(target)
                if ids is None:
                    try:
                        other = PageParser(target)
                        other.feed(target.read_text(encoding="utf-8"))
                        other.close()
                        ids = other.ids
                    except Exception:
                        ids = set()
                fragment = unquote(parts.fragment)
                if fragment not in ids:
                    errors.append(f"{page}: missing fragment #{fragment} in {target.relative_to(ROOT)}")

    if errors:
        print("Internal link and asset check failed:")
        for error in errors:
            print(f"  - {error}")
        return False
    print(f"Internal link and asset check passed for {len(pages)} production page(s).")
    return True


def css_files() -> list[Path]:
    css_root = ROOT / "styles"
    return sorted(css_root.rglob("*.css")) if css_root.exists() else []


def check_css() -> bool:
    errors: list[str] = []
    for path in css_files():
        text = path.read_text(encoding="utf-8")
        stack: list[tuple[str, int]] = []
        state = "normal"
        escaped = False
        line = 1
        i = 0
        pairs = {")": "(", "]": "[", "}": "{"}
        while i < len(text):
            char = text[i]
            nxt = text[i + 1] if i + 1 < len(text) else ""
            if char == "\n":
                line += 1
            if state == "comment":
                if char == "*" and nxt == "/":
                    state = "normal"
                    i += 2
                    continue
            elif state in ("single", "double"):
                quote = "'" if state == "single" else '"'
                if escaped:
                    escaped = False
                elif char == "\\":
                    escaped = True
                elif char == quote:
                    state = "normal"
            else:
                if char == "/" and nxt == "*":
                    state = "comment"
                    i += 2
                    continue
                if char == "'":
                    state = "single"
                elif char == '"':
                    state = "double"
                elif char in "([{":
                    stack.append((char, line))
                elif char in ")]}":
                    if not stack or stack[-1][0] != pairs[char]:
                        errors.append(f"{path}:{line}: unexpected closing delimiter {char}")
                    else:
                        stack.pop()
            i += 1

        if state == "comment":
            errors.append(f"{path}: unclosed CSS comment")
        elif state in ("single", "double"):
            errors.append(f"{path}: unclosed CSS string")
        for opening, opening_line in stack:
            errors.append(f"{path}:{opening_line}: unclosed CSS delimiter {opening}")

    if errors:
        print("CSS syntax-balance check failed:")
        for error in errors:
            print(f"  - {error}")
        return False
    print(f"CSS syntax-balance check passed for {len(css_files())} stylesheet(s).")
    return True


def check_structure() -> bool:
    missing = [name for name in REQUIRED_FILES if not (ROOT / name).is_file()]
    cname = ROOT / "CNAME"
    if cname.is_file() and cname.read_text(encoding="utf-8").strip() != "ai-sistem.ru":
        missing.append("CNAME must contain exactly ai-sistem.ru")
    if missing:
        print("Repository structure check failed:")
        for item in missing:
            print(f"  - {item}")
        return False
    print(f"Repository structure check passed ({len(REQUIRED_FILES)} required files).")
    return True


SECRET_PATTERNS = [
    ("private key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("AWS access key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("GitHub token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b")),
    ("Slack token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    ("OpenAI-style API key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b")),
    ("Google API key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("credential assignment", re.compile(
        r"""(?i)\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\b\s*[:=]\s*["']([^"']{12,})["']"""
    )),
]
PLACEHOLDERS = {"your_api_key", "replace_me", "changeme", "example", "placeholder", "xxxxxxxx"}


def check_secrets() -> bool:
    try:
        result = subprocess.run(
            ["git", "ls-files", "-z"], check=True, capture_output=True
        )
    except (OSError, subprocess.CalledProcessError) as exc:
        print(f"Secret scan failed to enumerate tracked files: {exc}")
        return False

    findings: list[str] = []
    for raw_path in result.stdout.split(b"\0"):
        if not raw_path:
            continue
        path = ROOT / raw_path.decode("utf-8", errors="replace")
        try:
            data = path.read_bytes()
            if b"\0" in data or len(data) > 2_000_000:
                continue
            content = data.decode("utf-8")
        except (OSError, UnicodeDecodeError):
            continue

        for label, pattern in SECRET_PATTERNS:
            for match in pattern.finditer(content):
                if label == "credential assignment":
                    value = match.group(1).strip().lower()
                    if any(item in value for item in PLACEHOLDERS):
                        continue
                line_number = content.count("\n", 0, match.start()) + 1
                findings.append(f"{path.relative_to(ROOT)}:{line_number}: possible {label}")

    if findings:
        print("Basic secret scan found possible credentials:")
        for finding in findings:
            print(f"  - {finding}")
        return False
    print("Basic secret scan passed for tracked text files.")
    return True



class LocalizationParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.texts: list[str] = []
        self.attributes: list[str] = []

    def handle_data(self, data: str) -> None:
        value = data.strip()
        if value and re.search(r"[А-Яа-яЁё]", value):
            self.texts.append(value)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if name in {"aria-label", "placeholder", "title", "content"} and value:
                if re.search(r"[А-Яа-яЁё]", value):
                    self.attributes.append(value)


def check_i18n() -> bool:
    errors: list[str] = []
    i18n_path = ROOT / "scripts/i18n.js"
    try:
        i18n_source = i18n_path.read_text(encoding="utf-8")
    except OSError as exc:
        print(f"Localization check failed: {exc}")
        return False

    match = re.search(r"const ru = (\\{.*?\\});\\s*let language", i18n_source, re.DOTALL)
    if not match:
        print("Localization check failed: unable to locate the RU dictionary.")
        return False
    try:
        dictionary = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        print(f"Localization check failed: RU dictionary is not valid JSON: {exc}")
        return False

    normalized_keys = {key.strip() for key in dictionary}
    script_paths = (
        "scripts/auth.js",
        "scripts/password-recovery.js",
        "scripts/landing.js",
    )
    for relative_path in script_paths:
        path = ROOT / relative_path
        if not path.is_file():
            errors.append(f"{relative_path}: required localization source is missing")
            continue
        source = path.read_text(encoding="utf-8")
        for value in re.findall(r'"([^"\\n]*[А-Яа-яЁё][^"\\n]*)"', source):
            if value.strip() not in normalized_keys:
                errors.append(f"{relative_path}: missing RU dictionary entry: {value}")

    for path in production_html_files():
        parser = LocalizationParser()
        try:
            parser.feed(path.read_text(encoding="utf-8"))
            parser.close()
        except Exception as exc:
            errors.append(f"{path}: unable to inspect localized content: {exc}")
            continue
        for value in parser.texts + parser.attributes:
            if value.strip() not in normalized_keys:
                errors.append(f"{path.relative_to(ROOT)}: missing RU dictionary entry: {value}")

    landing = ROOT / "index.html"
    if landing.is_file() and r"\\n" in landing.read_text(encoding="utf-8"):
        errors.append("index.html: literal backslash-n sequence found")
    if "Object.fromEntries" in i18n_source:
        errors.append("scripts/i18n.js: automatic reverse dictionary is not allowed")
    for required in ("new MutationObserver", "originalText", "originalAttributes", "ai-sistem-language"):
        if required not in i18n_source:
            errors.append(f"scripts/i18n.js: missing expected localization behavior: {required}")

    if errors:
        print("Localization coverage check failed:")
        for error in errors:
            print(f"  - {error}")
        return False
    print(
        f"Localization coverage check passed: {len(dictionary)} RU strings, "
        f"{len(production_html_files())} production page(s), and {len(script_paths)} scripts."
    )
    return True


CHECKS = {
    "html": check_html,
    "links": check_links,
    "css": check_css,
    "structure": check_structure,
    "secrets": check_secrets,
    "i18n": check_i18n,
}


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in CHECKS:
        print("Usage: python3 .github/scripts/check_site.py {html|links|css|structure|secrets|i18n}")
        raise SystemExit(2)
    raise SystemExit(0 if CHECKS[sys.argv[1]]() else 1)
