#!/usr/bin/env python3
"""
Ananta Forced-Alignment Helper (Phase 2)
Aligns a chapter audio file (.mp3 / .opus) against an Ananta sharded chapter JSON
using `stable-ts` (Whisper) to write exact `audioStartSec` / `audioEndSec` per verse.

Usage:
  pip install stable-ts
  python scripts/audio/align-chapter.py public/library/texts/bhagavad-gita/ch-02.json path/to/ch-02.mp3
"""
import json
import sys
from pathlib import Path

def main():
    if len(sys.argv) < 3:
        print("Usage: python align-chapter.py <chapter.json> <audio.mp3|opus> [model=base]")
        sys.exit(1)

    chapter_path = Path(sys.argv[1])
    audio_path = sys.argv[2]
    model_name = sys.argv[3] if len(sys.argv) > 3 else "base"

    import stable_whisper  # type: ignore

    chapter = json.loads(chapter_path.read_text(encoding="utf-8"))
    verses = chapter.get("verses", [])
    if not verses:
        print("No verses found in chapter JSON.")
        sys.exit(1)

    # Use IAST or Devanagari text for alignment
    lines = []
    for v in verses:
        text = " ".join(v.get("iast") or v.get("devanagari") or [v.get("translation", "")])
        lines.append(text.strip())

    model = stable_whisper.load_model(model_name)
    result = model.align(audio_path, "\n".join(lines), language="sa")

    for i, seg in enumerate(result.segments):
        if i < len(verses):
            verses[i]["audioStartSec"] = round(float(seg.start), 2)
            verses[i]["audioEndSec"] = round(float(seg.end), 2)

    chapter_path.write_text(json.dumps(chapter, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Aligned {len(verses)} verses in {chapter_path}")

if __name__ == "__main__":
    main()
