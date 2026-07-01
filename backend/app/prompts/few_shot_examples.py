"""
Three few-shot examples covering distinct domains (business earnings, health/science,
local politics) so the model generalizes the desired output pattern rather than
memorizing a single template. Each example is a (user, assistant) message pair,
formatted exactly the way a real request/response would look, so the model sees
realistic input/output distribution.

Exported as FEW_SHOT_MESSAGES: a flat list of {"role": ..., "content": ...} dicts
ready to splice into the `messages` array before the real user turn.
"""

_SCHEMA_REMINDER = """Produce the news brief as JSON matching this exact schema:
{
  "headline": string,
  "summary": string (2-4 sentences),
  "keywords": string[] (5-8 items),
  "seo_title": string (max 60 chars),
  "meta_description": string (max 160 chars),
  "category": one of [Politics, Business, Technology, Health, Science, Sports, Entertainment, World, Environment, Other],
  "confidence_score": number (0.0-1.0),
  "fact_check_flags": string[]
}"""

# --- Example 1: Business earnings report ---------------------------------
_EX1_SOURCE = """Meridian Foods, the packaged-snacks maker, reported third-quarter revenue of
$412 million, up 6% from the same quarter last year. Net income rose to $38 million from
$29 million, driven by lower input costs for wheat and vegetable oil. The company raised its
full-year revenue guidance to a range of $1.6 billion to $1.65 billion, citing stronger-than-
expected demand for its low-sodium product line. Shares rose 4% in after-hours trading
following the announcement. CEO Dana Whitfield said the company plans to expand production
capacity at its Ohio plant in the coming year."""

_EX1_OUTPUT = """{
  "headline": "Meridian Foods Raises Full-Year Guidance After Strong Q3",
  "summary": "Meridian Foods reported third-quarter revenue of $412 million, a 6% increase year-over-year, with net income climbing to $38 million on lower ingredient costs. The company raised its full-year revenue guidance to between $1.6 billion and $1.65 billion, pointing to demand for its low-sodium products. Shares rose 4% in after-hours trading, and the company plans to expand its Ohio production capacity.",
  "keywords": ["meridian foods", "quarterly earnings", "revenue guidance", "packaged snacks", "ohio manufacturing expansion", "low-sodium products"],
  "seo_title": "Meridian Foods Q3 Earnings Beat, Guidance Raised",
  "meta_description": "Meridian Foods posted 6% revenue growth in Q3 and raised its full-year outlook, citing demand for low-sodium snacks and lower input costs.",
  "category": "Business",
  "confidence_score": 0.95,
  "fact_check_flags": []
}"""

# --- Example 2: Health / science finding ----------------------------------
_EX2_SOURCE = """A study published in the Journal of Sleep Research followed 1,200 adults over
two years and found that participants who slept fewer than six hours per night were 27% more
likely to report symptoms of anxiety than those who slept seven to eight hours. The researchers,
based at a university sleep lab, used wearable trackers to measure sleep duration rather than
relying on self-reporting. The study's lead author noted that the findings show an association,
not a proven causal link, and called for further research using controlled interventions."""

_EX2_OUTPUT = """{
  "headline": "Study Links Short Sleep to Higher Anxiety Symptom Rates",
  "summary": "A two-year study of 1,200 adults found that those sleeping fewer than six hours nightly were 27% more likely to report anxiety symptoms than those sleeping seven to eight hours. Researchers used wearable trackers rather than self-reported sleep data. The study's lead author cautioned that the results show an association, not a proven causal link, and called for further controlled research.",
  "keywords": ["sleep and anxiety", "sleep research study", "wearable sleep trackers", "sleep duration", "mental health research", "anxiety symptoms"],
  "seo_title": "Short Sleep Tied to Higher Anxiety Risk, Study Finds",
  "meta_description": "A two-year study of 1,200 adults found a link between under six hours of sleep and a 27% higher rate of anxiety symptoms.",
  "category": "Health",
  "confidence_score": 0.9,
  "fact_check_flags": ["Study describes an association only; summary preserves this distinction and should not be read as proof of causation."]
}"""

# --- Example 3: Local politics (bare topic, not a full article) -----------
_EX3_SOURCE = """city council proposed bike lane expansion downtown"""

_EX3_OUTPUT = """{
  "headline": "City Council Weighs Downtown Bike Lane Expansion",
  "summary": "This is a general overview based on a brief topic rather than a full article. A city council has reportedly proposed expanding bike lanes in a downtown area, though specific details such as the proposal's scope, cost, or timeline are not available from the source provided. Further reporting would be needed to confirm the exact plan and its status.",
  "keywords": ["bike lane expansion", "city council proposal", "downtown infrastructure", "urban cycling policy", "local government"],
  "seo_title": "City Council Considers Downtown Bike Lane Expansion",
  "meta_description": "A city council has proposed expanding downtown bike lanes, though full details of the plan are not yet available.",
  "category": "Politics",
  "confidence_score": 0.35,
  "fact_check_flags": ["No specific dates, budget figures, or named officials were provided in the source topic; summary avoids inventing these details."]
}"""

FEW_SHOT_MESSAGES = [
    {
        "role": "user",
        "content": f'Source type: article\nSource content:\n"""\n{_EX1_SOURCE}\n"""\n\n{_SCHEMA_REMINDER}',
    },
    {"role": "assistant", "content": _EX1_OUTPUT},
    {
        "role": "user",
        "content": f'Source type: article\nSource content:\n"""\n{_EX2_SOURCE}\n"""\n\n{_SCHEMA_REMINDER}',
    },
    {"role": "assistant", "content": _EX2_OUTPUT},
    {
        "role": "user",
        "content": f'Source type: topic\nSource content:\n"""\n{_EX3_SOURCE}\n"""\n\n{_SCHEMA_REMINDER}',
    },
    {"role": "assistant", "content": _EX3_OUTPUT},
]
