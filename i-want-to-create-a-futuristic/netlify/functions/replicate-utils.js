const REPLICATE_API_BASE = "https://api.replicate.com/v1";
const MODEL_OWNER = "google";
const MODEL_NAME = "nano-banana-pro";

function json(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(payload)
  };
}

function getReplicateToken() {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    const error = new Error("Missing REPLICATE_API_TOKEN in Netlify environment variables.");
    error.statusCode = 500;
    throw error;
  }
  return token;
}

function buildPrompt(masterPrompt) {
  return [
    masterPrompt,
    "Use the provided input image as the identity reference for the subject.",
    "Preserve the subject's recognizable facial identity, hairstyle, approximate age, and key facial features while applying the requested style."
  ].join("\n\n");
}

async function createReplicatePrediction(input) {
  const response = await fetch(`${REPLICATE_API_BASE}/models/${MODEL_OWNER}/${MODEL_NAME}/predictions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getReplicateToken()}`,
      "Content-Type": "application/json",
      "Prefer": "wait=20",
      "Cancel-After": "5m"
    },
    body: JSON.stringify({ input })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || data.error || `Replicate returned HTTP ${response.status}`);
    error.statusCode = response.status;
    throw error;
  }

  return data;
}

async function getReplicatePrediction(predictionId) {
  const response = await fetch(`${REPLICATE_API_BASE}/predictions/${encodeURIComponent(predictionId)}`, {
    headers: {
      "Authorization": `Bearer ${getReplicateToken()}`
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || data.error || `Replicate returned HTTP ${response.status}`);
    error.statusCode = response.status;
    throw error;
  }

  return data;
}

function getOutputUrl(output) {
  if (typeof output === "string") return output;

  if (Array.isArray(output)) {
    const first = output.find(Boolean);
    if (typeof first === "string") return first;
    if (first && typeof first === "object") {
      return first.url || first.image || "";
    }
  }

  if (output && typeof output === "object") {
    return output.url || output.image || "";
  }

  return "";
}

function handleError(error) {
  return json(error.statusCode || 500, {
    error: error.message || "Something went wrong."
  });
}

module.exports = {
  buildPrompt,
  createReplicatePrediction,
  getOutputUrl,
  getReplicatePrediction,
  handleError,
  json
};
