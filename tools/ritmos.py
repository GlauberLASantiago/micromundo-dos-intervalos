"""Confere a edição impressa e extrai o ritmo dos 70 MusicXML do Finale."""
import argparse
import json
from fractions import Fraction
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1] / "trechos-musicais"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--atualizar", action="store_true", help="Gravar os tempos no banco de partituras")
args = parser.parse_args()
file = ROOT / "banco.js"
data = file.read_text(encoding="utf-8")
bank = json.loads(data.split("const readingBank = ", 1)[1].strip().removesuffix(";"))
scores = {item["id"]: item for item in bank}


def ticks(time, swing):
    """24 unidades por semínima. Desloca o contratempo sem alterar tercinas explícitas."""
    if swing and time % 1 == Fraction(1, 2):
        time = int(time) + swing
    value = time * 24
    assert value.denominator == 1
    return int(value)


count = 0
for day in range(1, 71):
    with ZipFile(ROOT / f"{day:02}.mxl") as archive:
        container = ElementTree.fromstring(archive.read("META-INF/container.xml"))
        entry = container.find(".//{*}rootfile").get("full-path")
        score = ElementTree.fromstring(archive.read(entry))
    divisions = int(score.findtext(".//divisions"))
    bpm = int(score.find(".//sound[@tempo]").get("tempo"))
    groups = {}
    for measure in score.iter("measure"):
        for word in measure.iter("words"):
            if word.text in ("A", "B", "C"):
                key = f"{word.text}{day}"
                notes = []
                events = []
                rhythm = {"bpm": bpm, "events": events}
                groups[key] = notes, rhythm
                swing = None
                marking = measure.find(".//swing[first]")
                if marking is not None:
                    first, second = int(marking.findtext("first")), int(marking.findtext("second"))
                    swing = Fraction(first, first + second)
                row = -1
                offset = 0
                graces = []
        if measure.find("print") is not None:
            row += 1
        # A única voz com notas é a primeira. Os <forward> são preenchimentos
        # invisíveis do Finale (anacruses, vozes vazias ou fim de compasso).
        time = Fraction(0)
        for note in measure.findall("note"):
            pitch = note.find("pitch")
            assert note.findtext("voice") == "1" and note.find("chord") is None
            if note.find("grace") is not None:
                step = "CDEFGAB".index(pitch.findtext("step"))
                midi = 12 * (int(pitch.findtext("octave")) + 1) + [0, 2, 4, 5, 7, 9, 11][step]
                graces.append(midi + int(pitch.findtext("alter", "0")))
                continue
            start = ticks(time, swing)
            time += Fraction(int(note.findtext("duration")), divisions)
            end = ticks(time, swing)
            if pitch is None:
                assert note.find("rest") is not None
                continue
            degree = 7 * int(pitch.findtext("octave")) + "CDEFGAB".index(pitch.findtext("step"))
            alt = int(pitch.findtext("alter", "0"))
            tie = int(note.find('tie[@type="stop"]') is not None)
            # B65, compasso 11. Na página impressa, o segundo Sol3 prolonga o primeiro.
            if key == "B65" and measure.get("number") == "11" and len(notes) == 10:
                assert degree == 25
                alt, tie = 0, 1
            if tie:
                assert events[-1][0] + events[-1][1] == offset + start, key
            notes.append([row, degree, alt, tie])
            events.append([offset + start, end - start, *graces])
            graces = []
        offset += ticks(time, swing)
        rhythm["total"] = offset
    assert list(groups) == [f"{s}{day}" for s in "ABC"]
    for key, (notes, rhythm) in groups.items():
        assert notes == [[p[0], *p[3:]] for p in scores[key]["points"]], key
        if args.atualizar:
            scores[key]["rhythm"] = rhythm
        else:
            assert scores[key]["rhythm"] == rhythm, key
        count += len(notes)

if args.atualizar:
    header = data.split("const readingBank = ", 1)[0]
    rows = ",\n".join(json.dumps(item, separators=(",", ":")) for item in bank)
    file.write_text(header + "const readingBank = [\n" + rows + "\n];\n", encoding="utf-8")
print(f"OK 70 MusicXML, 210 partituras, {count} figuras com altura, durações, pausas e ligaduras.")
