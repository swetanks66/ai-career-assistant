const mongoose = require("mongoose");

/**
 * job description schema : string
 * -resume text : string
 * -self description : string
 *
 * -matchscore: number
 *
 * technical question : [{
 *     question : " ",
 *     intenstions: " ",
 *     answer : " ",
 *  }]
 * - behavioural questions : [ {
 *    question : " ",
 *    intensions : " ",
 *    answer : " ", }]
 *
 * - skill gaps : [ {
 *    skill: ,
 *    severtiy {
 *     type: string,
 *     enum : ["low" , " medium" , "high"]
 * }
 * }]
 *
 * -prepration plan : [{
 *    day: number,
 * focus : string
 *  tasks : string }]
 */

const technicalQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "technical question is required "],
    },
    intention: {
      type: String,
      required: [true, " intention is required "],
    },
    answer: {
      type: String,
      required: [true, " Answer is required "],
    },
  },
  {
    _id: false,
  },
);

const behaviouralQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "technical question is required "],
    },
    intention: {
      type: String,
      required: [true, " intention is required "],
    },
    answer: {
      type: String,
      required: [true, " Answer is required "],
    },
  },
  {
    _id: false,
  },
);

const skillGapSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: [true, "skill is required "],
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: [true, "severity is required "],
    },
  },
  {
    _id: false,
  },
);

const preprationPlanSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: [true, "Day is required "],
  },
  focus: {
    type: String,
    required: [true, "Focus is required "],
  },
  tasks: [
    {
      type: String,
      required: [true, "task is required "],
    },
  ],
});

const interviewReportSchema = new mongoose.Schema(
  {
    jobDescription: {
      type: String,
      required: [true, " Job Description is required "],
    },
    resume: {
      type: String,
    },
    selfDescription: {
      type: String,
    },

    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [behaviouralQuestionSchema],
    skillGaps: [skillGapSchema],
    preparationPlan: [preprationPlanSchema],
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    title: {
      type: String,
      required: [true, "job title is required "],
    },
  },
  {
    timestamps: true,
  },
);

const interviewReportModel = mongoose.model(
  "interviewReport",
  interviewReportSchema,
);

module.exports = interviewReportModel;
