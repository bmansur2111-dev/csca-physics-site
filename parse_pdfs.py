import glob
import json
import os
import re
from pypdf import PdfReader

PDF_DIR = "pdftests"
OUT_FILE = os.path.join("src", "data", "questions.js")

TOPIC_MAP = {
    "mock_5": {
        "kinematics": [5, 12, 16, 19, 20, 24, 28, 29, 34, 39, 44],
        "dynamics": [2, 9, 22, 26, 31, 42, 45],
        "energy": [7, 13, 14, 21, 32, 38, 40, 41, 47, 48],
        "waves": [30, 36],
        "thermo": [4, 33, 46],
        "electrostatics": [6, 23, 27, 35],
        "dc": [1, 11, 15, 18],
        "magnetism_optics": [3, 8, 10, 17, 25, 37, 43],
    },
    "mock_6": {
        "kinematics": [7, 11, 14, 18, 29, 33, 38, 39, 44],
        "dynamics": [2, 3, 4, 16, 17, 22, 42],
        "energy": [10, 15, 20, 24, 28, 35, 37, 41, 46, 47],
        "waves": [9, 32],
        "thermo": [8, 23, 31],
        "electrostatics": [13, 21, 26, 30, 36, 43],
        "dc": [1, 6, 27, 40],
        "magnetism_optics": [5, 12, 19, 25, 34, 45, 48],
    },
    "mock_7": {
        "kinematics": [2, 9, 13, 18, 27, 29, 35, 42, 45, 48],
        "dynamics": [3, 4, 14, 20, 30, 37, 44],
        "energy": [7, 10, 16, 24, 26, 39, 43],
        "waves": [15],
        "thermo": [12, 22, 47],
        "electrostatics": [11, 19, 28, 36, 41],
        "dc": [6, 23, 33, 46],
        "magnetism_optics": [1, 5, 8, 17, 21, 25, 31, 34, 38, 40],
    },
    "mock_8": {
        "kinematics": [2, 7, 14, 21, 29, 31, 39],
        "dynamics": [3, 4, 8, 16, 20, 24, 32, 41],
        "energy": [12, 26, 36, 47, 48],
        "waves": [10, 25, 35],
        "thermo": [5, 18, 27, 37, 44],
        "electrostatics": [9, 19, 28, 38],
        "dc": [1, 13, 23, 33, 42],
        "magnetism_optics": [6, 11, 15, 17, 22, 30, 34, 40, 43, 45, 46],
    },
    "mock_9": {
        "kinematics": [5, 6, 7, 8, 9, 16, 43],
        "dynamics": [2, 3, 4, 10, 11, 12, 44],
        "energy": [13, 14, 15, 17, 18, 45, 46, 48],
        "waves": [1, 19, 20, 21],
        "thermo": [39, 40, 41, 42],
        "electrostatics": [25, 26, 27, 28],
        "dc": [24, 29, 30, 31, 32, 33],
        "magnetism_optics": [22, 23, 34, 35, 36, 37, 38, 47],
    },
    "mock_10": {
        "kinematics": [5, 6, 7, 9, 10, 12, 32, 35, 36],
        "dynamics": [2, 3, 4, 8, 11, 13, 14, 41],
        "energy": [16, 17, 22, 33, 34, 37, 40, 42, 43, 48],
        "waves": [18],
        "thermo": [21, 24],
        "electrostatics": [25, 26, 39, 44, 45, 47],
        "dc": [1, 19, 20, 23],
        "magnetism_optics": [15, 27, 28, 29, 30, 31, 38, 46],
    },
    "mock_11": {
        "kinematics": [6, 7, 9, 10, 11, 12, 17, 36, 39, 40],
        "dynamics": [2, 3, 4, 8, 13, 14, 44, 45, 47],
        "energy": [15, 19, 20, 21, 26, 37, 38, 43, 48],
        "waves": [18, 22],
        "thermo": [25, 28],
        "electrostatics": [29, 30, 34, 41, 42],
        "dc": [1, 23, 24, 27],
        "magnetism_optics": [5, 16, 31, 32, 33, 35, 46],
    },
    "mock_12": {
        "kinematics": [8, 16, 23, 29, 38, 39],
        "dynamics": [2, 3, 4, 10, 17, 24, 30, 34],
        "energy": [13, 21, 25, 42, 44, 45, 48],
        "waves": [11, 14, 32, 40],
        "thermo": [5, 19, 31],
        "electrostatics": [6, 15, 26, 33, 41, 47],
        "dc": [1, 9, 22, 35],
        "magnetism_optics": [7, 12, 18, 20, 27, 28, 36, 37, 43, 46],
    },
    "nov_15": {
        "kinematics": [1, 9, 10, 11, 12, 13, 14, 15, 17, 20],
        "dynamics": [3, 4, 5, 6, 7, 8, 16, 19, 26, 39, 46],
        "energy": [18, 21, 22, 23, 40],
        "waves": [24, 25],
        "thermo": [37],
        "electrostatics": [27, 28, 29, 30, 31, 41, 42, 43, 44, 45, 47, 48],
        "dc": [2, 32, 33, 36],
        "magnetism_optics": [34, 35, 38],
    },
}

KEYWORDS_TOPIC = [
    ("dc", r"\b(current|resistor|voltage|emf|electromotive|battery|circuit|ohm|ampere|watt|joule heating|terminal voltage)\b"),
    ("electrostatics", r"\b(charge|coulomb|electric field|potential|capacitor|electrostatic|point charge|deflect)\b"),
    ("magnetism_optics", r"\b(magnetic|flux|ampere force|lorentz|faraday|lenz|induced|coil|refractive|refraction|reflection|mirror|lens|prism|critical angle|total internal)\b"),
    ("thermo", r"\b(ideal gas|temperature|kelvin|pressure|adiabatic|internal energy|heat|carnot|humidity|vapor|volume)\b"),
    ("waves", r"\b(wave|frequency|wavelength|oscillation|pendulum|harmonic|sound|sonar|diffraction|hertz)\b"),
    ("energy", r"\b(kinetic energy|potential energy|work done|momentum|impulse|collision|power|efficiency|conservation of energy|regenerative)\b"),
    ("dynamics", r"\b(force|friction|tension|spring|hooke|normal force|incline|newton|inertia|weight|gravity|mass)\b"),
    ("kinematics", r"\b(velocity|speed|acceleration|displacement|distance|free fall|projectile|circular motion|angular|time)\b"),
]


def detect_exam_id(filename: str) -> str:
    name = filename.lower()
    m = re.search(r"mock[_\s-]*(\d+)", name)
    if m:
        return f"mock_{int(m.group(1))}"
    if "april" in name:
        return "april_2026"
    if "december" in name or "dec" in name:
        return "december_2026"
    if "nov" in name or "15.11" in name:
        return "nov_15"
    if "march" in name and re.search(r"2|ii", name):
        return "march_2"
    if "march" in name:
        return "march_1"
    if "jan" in name and re.search(r"2|ii", name):
        return "jan_2"
    if "jan" in name:
        return "jan_1"
    return re.sub(r"[^a-z0-9]+", "_", os.path.splitext(name)[0]).strip("_")


def get_topic(exam_id: str, q_num: int, text: str) -> str:
    mapping = TOPIC_MAP.get(exam_id, {})
    for topic, nums in mapping.items():
        if q_num in nums:
            return topic
    lower_text = text.lower()
    for topic, pattern in KEYWORDS_TOPIC:
        if re.search(pattern, lower_text):
            return topic
    return "kinematics"


def parse_pdf(pdf_path: str):
    exam_id = detect_exam_id(os.path.basename(pdf_path))
    reader = PdfReader(pdf_path)
    full_text = "\n".join(page.extract_text() or "" for page in reader.pages)

    parts = re.split(r"\bANSWERS\b|\bAnswers\b", full_text)
    body_text = parts[0]
    ans_text = parts[1] if len(parts) > 1 else ""

    ans_map = {}
    for m in re.finditer(r"\b(\d{1,2})[.\s]+([A-D])\b", ans_text):
        ans_map[int(m.group(1))] = "ABCD".index(m.group(2))

    q_blocks = re.split(r"\n(?=\d{1,2}\.\s)", body_text)
    questions = []

    for block in q_blocks:
        m_num = re.match(r"^(\d{1,2})\.\s+(.*)", block, re.S)
        if not m_num:
            continue
        q_num = int(m_num.group(1))
        if not (1 <= q_num <= 48):
            continue

        content = m_num.group(2)
        opt_split = re.split(r"\([A-D]\)|\b[A-D]\.", content)
        if len(opt_split) >= 5:
            q_text = re.sub(r"\s+", " ", opt_split[0]).strip()
            options = [re.sub(r"\s+", " ", o).strip() for o in opt_split[1:5]]
            questions.append({
                "id": f"{exam_id}_q{q_num}",
                "examId": exam_id,
                "number": q_num,
                "points": 2.5 if q_num >= 41 else 2.0,
                "topic": get_topic(exam_id, q_num, q_text),
                "text": q_text,
                "image": None,
                "options": options,
                "answer": ans_map.get(q_num, 0),
            })

    return questions


def main():
    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    pdf_files = sorted(glob.glob(os.path.join(PDF_DIR, "*.pdf")))
    all_questions = []

    for pdf_file in pdf_files:
        parsed = parse_pdf(pdf_file)
        print(f"{os.path.basename(pdf_file)} -> {len(parsed)} задач")
        all_questions.extend(parsed)

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("export const QUESTIONS = " + json.dumps(all_questions, ensure_ascii=False, indent=2) + ";\n")

    print(f"Итого сохранено в {OUT_FILE}: {len(all_questions)} задач")


if __name__ == "__main__":
    main()