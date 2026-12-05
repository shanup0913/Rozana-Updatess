const { getPublicToolsStatus, runPublicTool } = require('../services/toolsAiService');

async function fetchToolsAiStatus(_req, res) {
  return res.json({
    success: true,
    ...getPublicToolsStatus(),
  });
}

async function executePublicAiTool(req, res, next) {
  try {
    const { tool, input, options } = req.body;
    const result = await runPublicTool({ tool, input, options });
    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (error.response?.data?.error?.message) {
      return res.status(502).json({
        success: false,
        message: `AI provider error: ${error.response.data.error.message}`,
      });
    }
    return next(error);
  }
}

module.exports = {
  fetchToolsAiStatus,
  executePublicAiTool,
};
