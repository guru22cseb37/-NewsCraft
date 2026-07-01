"""
Computes readability metrics locally using `textstat`, rather than asking Claude
to self-report a Flesch score — LLMs are not reliable at computing this precisely.
"""
import textstat

from app.models.schemas import ReadabilityScore

# Rough grade-level bucketing based on Flesch Reading Ease, per the standard scale.
_GRADE_BANDS = (
    (90.0, "5th grade (very easy)"),
    (80.0, "6th grade (easy)"),
    (70.0, "7th grade (fairly easy)"),
    (60.0, "8th-9th grade (plain English)"),
    (50.0, "10th-12th grade (fairly difficult)"),
    (30.0, "College (difficult)"),
    (0.0, "College graduate (very difficult)"),
)


def _grade_label(flesch_score: float) -> str:
    for threshold, label in _GRADE_BANDS:
        if flesch_score >= threshold:
            return label
    return _GRADE_BANDS[-1][1]


def compute_readability(text: str) -> ReadabilityScore:
    """Compute Flesch Reading Ease and a human-readable grade-level label for `text`."""
    if not text or not text.strip():
        return ReadabilityScore(flesch_reading_ease=0.0, grade_level="Unknown")

    score = textstat.flesch_reading_ease(text)
    # Clamp — textstat can return values outside the nominal 0-100 range on short/odd text.
    clamped = max(-50.0, min(120.0, float(score)))
    return ReadabilityScore(
        flesch_reading_ease=round(clamped, 1),
        grade_level=_grade_label(clamped),
    )
