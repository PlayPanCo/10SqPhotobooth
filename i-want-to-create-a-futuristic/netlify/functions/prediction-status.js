const {
  getOutputUrl,
  getReplicatePrediction,
  handleError,
  json
} = require("./replicate-utils");

exports.handler = async function predictionStatus(event) {
  if (event.httpMethod !== "GET") {
    return json(405, { error: "Method not allowed." });
  }

  try {
    const params = new URLSearchParams(event.rawQuery || "");
    const predictionId = String(params.get("id") || "").trim();

    if (!predictionId) {
      return json(400, { error: "Missing prediction id." });
    }

    const prediction = await getReplicatePrediction(predictionId);

    return json(200, {
      imageUrl: getOutputUrl(prediction.output),
      predictionId: prediction.id,
      status: prediction.status,
      error: prediction.error || null
    });
  } catch (error) {
    return handleError(error);
  }
};
