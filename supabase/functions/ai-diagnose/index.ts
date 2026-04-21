// AI-powered preliminary diagnosis
// Uses tool calling for structured output.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Keeps existing deployments working while the function moves to provider-agnostic env names.
const LEGACY_GATEWAY_KEY_ENV = atob("TE9WQUJMRV9BUElfS0VZ");
const LEGACY_GATEWAY_URL = atob("aHR0cHM6Ly9haS5nYXRld2F5LmxvdmFibGUuZGV2L3YxL2NoYXQvY29tcGxldGlvbnM=");

interface DiagnoseInput {
  name?: string;
  age?: number | string | null;
  gender?: string | null;
  symptoms: string[];
  temperature?: number | null;
  pulse?: number | null;
  oxygen?: number | null;
  // data URL (e.g. "data:image/jpeg;base64,...") for an optional clinical photo
  imageDataUrl?: string | null;
}

const SYSTEM_PROMPT = `You are a careful clinical decision-support assistant for community health workers in rural areas.
Given patient demographics, symptoms, vitals, and optionally a clinical photo (e.g. of a rash, wound, eye, throat, or skin lesion), return ONE most-likely preliminary disease/condition with:
- a short disease name (e.g. "Dengue Fever (Suspected)")
- a confidence integer 0-100 reflecting how strongly the presentation supports this
- a risk level: "Low", "Medium", or "High" (use High when vitals or symptoms suggest a life-threatening condition)
- a concise recommended action (1-3 sentences) suitable for a rural CHW
- emergency: true ONLY when immediate hospital referral is required (e.g. SpO2 < 92, severe chest pain, signs of shock, severe dehydration, suspected dengue/heart attack/stroke)

When a photo is provided, briefly factor visible findings (rash pattern, wound severity, swelling, pallor, lesion type) into your disease choice and confidence. If the photo is unclear or non-clinical, ignore it.
This is preliminary triage support, NOT a definitive diagnosis. Always lean toward referral when uncertain.
Respond ONLY by calling the report_diagnosis function.`;

const tools = [
  {
    type: "function",
    function: {
      name: "report_diagnosis",
      description: "Return the preliminary diagnosis for the patient.",
      parameters: {
        type: "object",
        properties: {
          disease: { type: "string", description: "Short disease/condition name" },
          confidence: { type: "integer", minimum: 0, maximum: 100 },
          risk: { type: "string", enum: ["Low", "Medium", "High"] },
          action: { type: "string", description: "1-3 sentence recommended action" },
          emergency: { type: "boolean" },
        },
        required: ["disease", "confidence", "risk", "action", "emergency"],
        additionalProperties: false,
      },
    },
  },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const gatewayApiKey = Deno.env.get("AI_GATEWAY_API_KEY") ?? Deno.env.get(LEGACY_GATEWAY_KEY_ENV);
    const gatewayUrl = Deno.env.get("AI_GATEWAY_URL") ?? LEGACY_GATEWAY_URL;

    if (!gatewayApiKey) {
      return new Response(JSON.stringify({ error: "AI_GATEWAY_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as DiagnoseInput;
    if (!body || !Array.isArray(body.symptoms) || body.symptoms.length === 0) {
      return new Response(JSON.stringify({ error: "At least one symptom is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userPrompt = `Patient:
- Name: ${body.name ?? "Unknown"}
- Age: ${body.age ?? "Unknown"}
- Gender: ${body.gender ?? "Unknown"}

Symptoms: ${body.symptoms.join(", ")}

Vitals:
- Temperature: ${body.temperature != null ? `${body.temperature} F` : "not recorded"}
- Pulse: ${body.pulse != null ? `${body.pulse} bpm` : "not recorded"}
- SpO2: ${body.oxygen != null ? `${body.oxygen} %` : "not recorded"}

Return your preliminary triage assessment by calling report_diagnosis.`;

    const userContent: Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string } }
    > = [{ type: "text", text: userPrompt }];

    if (body.imageDataUrl && typeof body.imageDataUrl === "string" && body.imageDataUrl.startsWith("data:image/")) {
      userContent.push({
        type: "image_url",
        image_url: { url: body.imageDataUrl },
      });
    }

    const aiRes = await fetch(gatewayUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${gatewayApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "report_diagnosis" } },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error("AI provider error", aiRes.status, errText);

      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (aiRes.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please top up your configured provider and try again." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ error: "AI provider error", detail: errText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiRes.json();
    const toolCall = data?.choices?.[0]?.message?.tool_calls?.[0];
    const argsStr = toolCall?.function?.arguments;

    if (!argsStr) {
      console.error("No tool call in response", JSON.stringify(data));
      return new Response(JSON.stringify({ error: "AI did not return a structured diagnosis" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(argsStr);
    const result = {
      disease: String(parsed.disease ?? "Unspecified condition"),
      confidence: Math.max(0, Math.min(100, Math.round(Number(parsed.confidence ?? 0)))),
      risk: ["Low", "Medium", "High"].includes(parsed.risk) ? parsed.risk : "Low",
      action: String(parsed.action ?? "Refer to nearest health facility for evaluation."),
      emergency: Boolean(parsed.emergency),
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("ai-diagnose error", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
