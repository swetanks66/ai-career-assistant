const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");
const puppeteer = require("puppeteer");

const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

function assertAiConfigured() {
  if (!ai) {
    const error = new Error(
      "AI analysis is not configured. Set GOOGLE_GENAI_API_KEY in BACKEND/.env.",
    );
    error.statusCode = 503;
    throw error;
  }
}

const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .describe(
      "A score between 0 and 100 indicating how well the candidate's profile matches the job describe",
    ),
  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The technical question can be asked in the interview"),
        intention: z
          .string()
          .describe("The intention of interviewer behind asking this question"),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover, what approach to take etc.",
          ),
      }),
    )
    .describe(
      "Technical questions that can be asked in the interview along with their intention and how to answer them",
    ),
  behavioralQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The technical question can be asked in the interview"),
        intention: z
          .string()
          .describe("The intention of interviewer behind asking this question"),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover, what approach to take etc.",
          ),
      }),
    )
    .describe(
      "Behavioral questions that can be asked in the interview along with their intention and how to answer them",
    ),
  skillGaps: z
    .array(
      z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z
          .enum(["low", "medium", "high"])
          .describe(
            "The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances",
          ),
      }),
    )
    .describe(
      "List of skill gaps in the candidate's profile along with their severity",
    ),
  preparationPlan: z
    .array(
      z.object({
        day: z
          .number()
          .describe("The day number in the preparation plan, starting from 1"),
        focus: z
          .string()
          .describe(
            "The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc.",
          ),
        tasks: z
          .array(z.string())
          .describe(
            "List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.",
          ),
      }),
    )
    .describe(
      "A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively",
    ),
  title: z
    .string()
    .describe(
      "The title of the job for which the interview report is generated",
    ),
});

function normalizeInterviewReport(rawReport, jobDescription) {
  const report = rawReport?.interview_report || rawReport?.interviewReport || rawReport;
  const rawSkillGaps = report?.skillGaps || report?.skill_gaps || [];
  const rawPreparation =
    report?.preparationPlan || report?.preparation_plan || [];
  const rawTechnical =
    report?.technicalQuestions || report?.technical_questions || [];
  const rawBehavioral =
    report?.behavioralQuestions || report?.behavioral_questions || [];

  const skillGaps = rawSkillGaps.map((gap) => {
    if (typeof gap === "string") {
      return { skill: gap, severity: "medium" };
    }

    return {
      skill: gap.skill || gap.name || "Unspecified skill",
      severity: ["low", "medium", "high"].includes(gap.severity)
        ? gap.severity
        : "medium",
    };
  });

  const preparationPlan = rawPreparation.map((item, index) => {
    if (typeof item === "string") {
      return {
        day: index + 1,
        focus: skillGaps[index]?.skill || "Interview preparation",
        tasks: [item],
      };
    }

    return {
      day: Number(item.day || item.days || index + 1),
      focus: item.focus || "Interview preparation",
      tasks: Array.isArray(item.tasks) ? item.tasks : [],
    };
  });

  const normalizeQuestions = (questions) =>
    questions
      .filter((question) => question && typeof question === "object")
      .map((question) => ({
        question: question.question || "Discuss your relevant experience.",
        intention: question.intention || "Assess role readiness.",
        answer: question.answer || "Use a specific example and explain your approach.",
      }));

  return {
    matchScore: Number(report?.matchScore ?? report?.match_score ?? 0),
    technicalQuestions: normalizeQuestions(rawTechnical),
    behavioralQuestions: normalizeQuestions(rawBehavioral),
    skillGaps,
    preparationPlan,
    title:
      report?.title ||
      jobDescription.split(/\r?\n/)[0].trim().slice(0, 120) ||
      "Target role",
  };
}

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  assertAiConfigured();
  const prompt = `Analyze this candidate against the target role and current market expectations. Generate an interview report with an evidence-based match score, the most important skill gaps to close, and a practical preparation plan. Prioritize skills that are commonly requested for this role in the current job market.
                        Candidate details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: zodToJsonSchema(interviewReportSchema),
    },
  });

  if (!response.text) {
    throw new Error("AI returned an empty analysis.");
  }

  let parsedResponse;
  try {
    parsedResponse = JSON.parse(response.text);
  } catch (error) {
    throw new Error("AI returned an invalid analysis response.");
  }

  return normalizeInterviewReport(parsedResponse, jobDescription);
}

async function generatePdfFromHtml(htmlContent) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle0" });

  const pdfBuffer = await page.pdf({
    format: "A4",
    margin: {
      top: "20mm",
      bottom: "20mm",
      left: "15mm",
      right: "15mm",
    },
  });

  await browser.close();

  return pdfBuffer;
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
  assertAiConfigured();
  const resumePdfSchema = z.object({
    html: z
      .string()
      .describe(
        "The HTML content of the resume which can be converted to PDF using any library like puppeteer",
      ),
  });

  const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: zodToJsonSchema(resumePdfSchema),
    },
  });

  const jsonContent = JSON.parse(response.text);

  const pdfBuffer = await generatePdfFromHtml(jsonContent.html);

  return pdfBuffer;
}

module.exports = { generateInterviewReport, generateResumePdf };
