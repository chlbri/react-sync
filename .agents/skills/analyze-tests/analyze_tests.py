import re
from pathlib import Path

DEFAULT_PRINT_WIDTH = 80

CONFIG_FILES = (
    "vite.config.ts",
    "vite.config.mts",
    "vite.config.js",
    "vite.config.mjs",
    ".prettierrc.yml",
    ".prettierrc.yaml",
    ".prettierrc",
    ".prettierrc.json",
)

PRINT_WIDTH_PATTERN = re.compile(r"printWidth\W+(\d+)")


def find_repository_root() -> Path:
    """Walk up from the current directory to the repository root."""
    for parent in (Path.cwd(), *Path.cwd().parents):
        if (parent / ".git").exists():
            return parent
    return Path(__file__).resolve().parents[3]


def read_print_width() -> int:
    """Read `printWidth` from the repository root formatter configuration."""
    root = find_repository_root()
    for name in CONFIG_FILES:
        path = root / name
        if not path.is_file():
            continue
        match = PRINT_WIDTH_PATTERN.search(path.read_text(encoding="utf8"))
        if match:
            return int(match.group(1))
    return DEFAULT_PRINT_WIDTH


PRINT_WIDTH = read_print_width()

indent = "    "  # 4 spaces — adjust to the nesting level
tests = [
    "test('#01 => ...', () => expect(...).toBe(...));",
    # add one entry per test, written as a single-line string
]
for t in tests:
    n = len(indent + t)
    mark = "SINGLE" if n <= PRINT_WIDTH else "MULTI"
    print(f"{n:3d} [{mark}] (printWidth {PRINT_WIDTH}): {t[:70]}")
