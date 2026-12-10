
import requests
import json

from app.core.config import settings


def ask_ollama(prompt: str, temperature: float = 0.2) -> str:
    url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat"

    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "stream": False,
        "options": {
            "temperature": temperature
        }
    }

    try:
        response = requests.post(
            url,
            json=payload,
            timeout=(10, 180)
        )

        response.raise_for_status()

        result = response.json()
        answer = result.get("message", {}).get("content", "").strip()

        if not answer:
            raise RuntimeError("Ollama returned an empty response.")

        return answer

    except requests.exceptions.ConnectionError:
        raise RuntimeError(
            "Cannot connect to Ollama. Make sure Ollama is running."
        )

    except requests.exceptions.Timeout:
        raise RuntimeError("Ollama request timed out.")

    except requests.exceptions.RequestException as error:
        raise RuntimeError(f"Ollama API error: {error}")


def generate_question(role, difficulty, previous_questions):

    prompt = f"""
You are an experienced technical interviewer for INTERVIQ.

Job Role: {role}
Difficulty: {difficulty}

Previously asked questions:
{previous_questions}

Generate exactly ONE new technical interview question.

Rules:
1. Do not repeat previous questions.
2. Keep the question relevant to the selected job role.
3. Match the selected difficulty.
4. Do not provide the answer.
5. Return only the interview question.
"""

    return ask_ollama(prompt, temperature=0.5)


def evaluate_answer(question, answer, role):

    prompt = f"""
You are a highly accurate and fair technical interview evaluator
for the INTERVIQ AI interview platform.

Your responsibility is to evaluate the candidate's actual answer,
not to invent mistakes or give generic feedback.

Candidate Role: {role}

Interview Question:
{question}

Candidate Answer:
{answer}

IMPORTANT EVALUATION RULES:

1. First understand what the interview question is asking.
2. Check the candidate's answer carefully before assigning a score.
3. If the answer contains code, inspect its syntax, logic,
   expected output, and edge cases.
4. Verify technical claims before calling them correct or incorrect.
5. Consider the programming language and its version-specific behavior.
6. Do not mark a correct solution as incorrect.
7. Do not invent errors that are not present in the answer.
8. Do not confuse a dictionary, list, set, or other data structure.
9. Consider whether the solution actually satisfies the question.
10. If the answer is correct, clearly acknowledge that it is correct.
11. Do not suggest unnecessary changes to an already correct solution.
12. If you are uncertain about a technical detail, do not make
    a confident false claim.
13. Do not claim that you executed code or tested it on a computer.
    You may reason through its expected output.
14. Give marks based on correctness, relevance, explanation,
    and completeness rather than answer length.

PYTHON-SPECIFIC ACCURACY RULE:

For Python 3.7 and later, dictionaries preserve insertion order.

For example:

list(dict.fromkeys(['a', 'b', 'c', 'a', 'b']))

returns:

['a', 'b', 'c']

This is a valid way to remove duplicates while preserving
the original order of elements in Python 3.7 and later.

Do not incorrectly state that dict.fromkeys() loses insertion order
or that converting its keys to a list does not work.

SCORING GUIDELINES:

9-10: Correct, complete, and technically strong answer.
7-8: Mostly correct, with minor gaps or improvements needed.
5-6: Partially correct, with important missing concepts.
3-4: Significant technical errors or incomplete understanding.
0-2: Incorrect, irrelevant, or no meaningful answer.

If the answer is fully correct, give it an appropriate high score.
Do not deduct marks for stylistic preferences alone.

REQUIRED OUTPUT FORMAT:

1. Score out of 10:
Give a numerical score and a brief reason.

2. Technical Accuracy:
Explain whether the answer is technically correct.
Identify actual errors only.

3. Strengths:
Mention what the candidate did correctly.

4. Weaknesses:
Mention genuine weaknesses. Write "No major weaknesses"
if the answer is correct.

5. Missing Concepts:
Mention relevant missing concepts. Write "None"
if nothing important is missing.

6. Improved Answer:
Provide a better answer only if improvement is needed.
If the original answer is already correct, clearly say so.

7. Suggestions for Improvement:
Give practical and relevant suggestions.

Use simple, professional, constructive language.
Evaluate the actual answer fairly and consistently.
"""

    return ask_ollama(prompt, temperature=0.1)


def generate_final_report(role, experience, difficulty, interview_type, questions):
    """
    Generate a final interview analysis from saved question evaluations.
    """

    interview_data = {
        "role": role,
        "experience": experience,
        "difficulty": difficulty,
        "interview_type": interview_type,
        "questions": questions
    }

    prompt = f"""
You are INTERVIQ's professional interview report analyst.

Analyze only the interview data provided below.
Do not invent facts, scores, achievements, or weaknesses.

INTERVIEW DATA:
{json.dumps(interview_data, ensure_ascii=False, default=str)}

Return ONLY valid JSON with exactly these keys:

{{
  "overall_summary": "A concise summary of the candidate's performance.",
  "technical_analysis": "Analysis of technical knowledge and accuracy.",
  "communication_analysis": "Analysis of clarity and structure based on written answers only. Explicitly state that speaking skills, pronunciation and voice cannot be assessed from text.",
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}}

Rules:
1. Use evidence from the submitted answers and their evaluations.
2. Do not contradict the saved evaluations.
3. Do not invent missing concepts or technical mistakes.
4. If there are no significant weaknesses, say so.
5. Give practical, specific recommendations.
6. Use simple, professional language.
7. Return JSON only. Do not use Markdown code fences.
"""

    result = ask_ollama(prompt, temperature=0.1)

    try:
        start = result.find("{")
        end = result.rfind("}") + 1

        if start == -1 or end <= start:
            raise ValueError("No JSON object found.")

        report = json.loads(result[start:end])

        required_keys = [
            "overall_summary",
            "technical_analysis",
            "communication_analysis",
            "strengths",
            "weaknesses",
            "recommendations"
        ]

        for key in required_keys:
            if key not in report:
                raise ValueError(f"Missing report field: {key}")

        for key in ["strengths", "weaknesses", "recommendations"]:
            if not isinstance(report[key], list):
                raise ValueError(f"Invalid report field: {key}")

        return report

    except (ValueError, json.JSONDecodeError) as error:
        raise RuntimeError(
            f"Unable to generate a valid final report: {error}"
        )
