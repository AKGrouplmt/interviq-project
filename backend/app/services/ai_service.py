from openai import OpenAI
from app.core.config import settings


client = OpenAI(
    api_key=settings.OPENAI_API_KEY
)


def generate_question(role, difficulty, previous_questions):

    prompt = f"""
    You are an expert technical interviewer.

    Job Role: {role}
    Difficulty: {difficulty}

    Previous Questions:
    {previous_questions}

    Generate ONE new interview question.

    Rules:
    1. Do not repeat previous questions.
    2. Ask relevant technical questions.
    3. Match the selected difficulty.
    4. Do not provide the answer.
    5. Return only the question.
    """

    response = client.responses.create(
        model=settings.OPENAI_MODEL,
        input=prompt
    )

    return response.output_text.strip()


def evaluate_answer(question, answer, role):

    prompt = f"""
    You are a professional technical interview evaluator.

    Candidate Role: {role}

    Interview Question:
    {question}

    Candidate Answer:
    {answer}

    Evaluate the answer.

    Return:
    1. Score out of 10.
    2. Technical accuracy.
    3. Strengths.
    4. Weaknesses.
    5. Missing concepts.
    6. Improved answer.
    7. Suggestions for improvement.

    Be fair and constructive.
    """

    response = client.responses.create(
        model=settings.OPENAI_MODEL,
        input=prompt
    )

    return response.output_text.strip()