const {
  buildPrompt,
  createReplicatePrediction,
  getOutputUrl,
  handleError,
  json
} = require("./replicate-utils");

exports.handler = async function generateAvatar(event) {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const image = String(body.image || "");
    const masterPrompt = String(body.masterPrompt || "").trim();

    if (!image.startsWith("data:image/")) {
      return json(400, { error: "Missing captured selfie image." });
    }

    if (!masterPrompt) {
      return json(400, { error: "Missing selected style prompt." });
    }

    const prediction = await createReplicatePrediction({
      prompt: buildPrompt(masterPrompt),
      image_input: [image],
      aspect_ratio: "3:4",
      resolution: "2K",
      output_format: "png",
      safety_filter_level: "block_only_high",
      allow_fallback_model: false
    });

    return json(200, {
      imageUrl: getOutputUrl(prediction.output),
      predictionId: prediction.id,
      status: prediction.status
    });
  } catch (error) {
    return handleError(error);
  }
};
