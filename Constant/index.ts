export const resumes: Resume[] = [
  {
    id: "1",
    companyName: "Google",
    jobTitle: "Frontend Developer",
    imagePath: "/images/resume-1.png",
    resumePath: "/resumes/resume-1.pdf",
    feedback: {
      overallScore: 85,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "2",
    companyName: "Microsoft",
    jobTitle: "Cloud Engineer",
    imagePath: "/images/resume-2.png",
    resumePath: "/resumes/resume-2.pdf",
    feedback: {
      overallScore: 55,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "3",
    companyName: "Apple",
    jobTitle: "iOS Developer",
    imagePath: "/images/resume-3.png",
    resumePath: "/resumes/resume-3.pdf",
    feedback: {
      overallScore: 75,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
];


export const AIResponseFormat = `
{
  "overallScore": number,               // 0-100
  "ATS": {
    "score": number,                    // 0-100
    "tips": [{ "type": "good" | "improve", "tip": "string" }]
  },
  "toneAndStyle": {
    "score": number,
    "tips": [{ "type": "good" | "improve", "tip": "string", "explanation": "string" }]
  },
  "content": {
    "score": number,
    "tips": [{ "type": "good" | "improve", "tip": "string", "explanation": "string" }]
  },
  "structure": {
    "score": number,
    "tips": [{ "type": "good" | "improve", "tip": "string", "explanation": "string" }]
  },
  "skills": {
    "score": number,
    "tips": [{ "type": "good" | "improve", "tip": "string", "explanation": "string" }]
  }
}
`.trim();

/**
 * prepareInstructions
 * - jobTitle, jobDescription required
 * - AIResponseFormat optional (defaults to the exported constant above)
 */
export const prepareInstructions = ({
  jobTitle,
  jobDescription,
  AIResponseFormat: responseFormat = AIResponseFormat,
}: {
  jobTitle: string;
  jobDescription: string;
  AIResponseFormat?: string;
}) => `
You are an expert resume analysis assistant. Analyze the uploaded resume in the context of the job below.

Job Title: ${jobTitle}
Job Description: ${jobDescription}

IMPORTANT: Return your answer STRICTLY as a single VALID JSON object that exactly follows this schema (no explanation, no markdown, no extra text, only JSON):

${responseFormat}

Rules:
1. All score fields must be numbers 0-100. If unsure, use 0.
2. "tips" arrays may be empty, but must be present.
3. Do not return any text outside the JSON object.
4. If you cannot extract structured values, still return a JSON object using sensible defaults (scores 0 and empty arrays).

Return only the JSON object.
`.trim();
