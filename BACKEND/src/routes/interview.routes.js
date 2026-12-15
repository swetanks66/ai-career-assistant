const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");
const interviewController = require("../controllers/interview.controller");

const interviewRouter = express.Router();
/**
 * @route POST  /api/interview
 * @description generate new interview report on the basis of user self descriptions , resume pdf and job description
 * @access private
 */

interviewRouter.post(
  "/",
  authMiddleware.authuser,
  upload.single("resume"),
  interviewController.generateInterViewReportController,
);

/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId.
 * @access private
 */

interviewRouter.get(
  "/report/:interviewId",
  authMiddleware.authuser,
  interviewController.getInterviewReportByIdController,
);

/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get(
  "/",
  authMiddleware.authuser,
  interviewController.getAllInterviewReportsController,
);

/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */

interviewRouter.post(
  "/resume/pdf/:interviewReportId",
  authMiddleware.authuser,
  interviewController.generateResumePdfController,
);

module.exports = interviewRouter;
