import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ratioDescriptions: Record<string, string> = {
  "1:1": "square format (1:1 aspect ratio)",
  "3:4": "portrait format (3:4 aspect ratio, taller than wide)",
  "4:3": "landscape format (4:3 aspect ratio, wider than tall)",
  "2:3": "tall portrait format (2:3 aspect ratio)",
  "3:2": "wide landscape format (3:2 aspect ratio)",
  "9:16": "vertical phone format (9:16 aspect ratio, very tall and narrow)",
  "16:9": "widescreen format (16:9 aspect ratio, cinematic wide)",
};

const extractGeminiImage = (data: any): string | null => {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!parts) return null;

  for (const part of parts) {
    if (part?.inlineData?.data && part?.inlineData?.mimeType) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  return null;
};

const extractLovableImage = (data: any): string | null => {
  const imageUrl = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!imageUrl || typeof imageUrl !== "string") return null;
  return imageUrl;
};

const tryLovableFallback = async (
  prompt: string,
  imageBase64: string,
  lovableApiKey: string
): Promise<string | null> => {
  const lovableModelCandidates = [
    "google/gemini-2.5-flash-image",
    "google/gemini-3.1-flash-image-preview",
    "google/gemini-3-pro-image-preview",
  ];

  for (const model of lovableModelCandidates) {
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: imageBase64 } },
            ],
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Lovable AI fallback error (model=${model}):`, response.status, errorText);
      continue;
    }

    const data = await response.json();
    const generatedImage = extractLovableImage(data);
    if (generatedImage) {
      return generatedImage;
    }

    console.error(`Lovable AI fallback returned no image (model=${model})`);
  }

  return null;
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, style, aspectRatio = "1:1" } = await req.json();

    if (!imageBase64 || !style) {
      return new Response(
        JSON.stringify({ error: "Missing image or style parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY is not configured");
      throw new Error("AI service is not configured. Please contact support.");
    }

    const ratioDesc = ratioDescriptions[aspectRatio] || ratioDescriptions["1:1"];

    const stylePrompts: Record<string, string> = {
      corporate: `Transform this person's photo into a highly realistic professional corporate headshot in ${ratioDesc}. The person should be wearing a formal dark business suit with a white dress shirt and subtle tie. Background should be a clean, solid neutral gray studio backdrop. Professional studio lighting with soft shadows. The face must remain identical to the original photo - same features, same expression, just enhanced lighting. Compose the image to fill the ${ratioDesc} frame naturally with appropriate headroom and body visible as needed. Ultra-realistic, photographic quality.`,
      casual: `Transform this person's photo into a polished smart-casual professional headshot in ${ratioDesc}. The person should be wearing a clean collared shirt or smart sweater. Background should be a softly blurred modern office or neutral backdrop. Natural, warm lighting. The face must remain identical to the original photo. Compose the image to fill the ${ratioDesc} frame naturally with appropriate framing. Ultra-realistic, photographic quality.`,
      passport: `Transform this person's photo into a standard passport-style photograph in ${ratioDesc}. Plain white background. The person should have a neutral expression, mouth closed, eyes open and looking directly at camera. No hat or head covering unless for religious purposes. Even, shadow-free lighting. The face must remain identical to the original photo. Compose the image to fill the ${ratioDesc} frame with standard passport photo framing. Ultra-realistic, photographic quality.`,
    };

    const prompt = stylePrompts[style] || stylePrompts.corporate;

    // Parse the data URL to extract mime type and base64 data
    let mimeType = "image/jpeg";
    let base64Data = imageBase64;

    if (imageBase64.startsWith("data:")) {
      const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        base64Data = match[2];
      }
    }

    const inputImageUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:${mimeType};base64,${base64Data}`;

    console.log(`Generating portrait: style=${style}, ratio=${aspectRatio}, mimeType=${mimeType}`);

    // Call Google Gemini API directly with model fallback
    const modelCandidates = [
      "gemini-2.5-flash-image",
      "gemini-3.1-flash-image-preview",
      "gemini-3-pro-image-preview",
    ];

    let response: Response | null = null;
    let lastStatus = 0;
    let sawQuotaError = false;
    let sawModalityError = false;
    let sawApiKeyError = false;

    for (const model of modelCandidates) {
      const candidateResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType,
                      data: base64Data,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["IMAGE"],
            },
          }),
        }
      );

      if (candidateResponse.ok) {
        response = candidateResponse;
        break;
      }

      const candidateErrorText = await candidateResponse.text();
      console.error(`Gemini API error (model=${model}):`, candidateResponse.status, candidateErrorText);
      lastStatus = candidateResponse.status;

      if (candidateResponse.status === 429) sawQuotaError = true;
      if (candidateResponse.status === 400 && candidateErrorText.includes("response modalities")) sawModalityError = true;
      if (candidateResponse.status === 400 && candidateErrorText.includes("API_KEY")) sawApiKeyError = true;

      const shouldTryNextModel =
        candidateResponse.status === 404 ||
        candidateResponse.status === 429 ||
        (candidateResponse.status === 400 && candidateErrorText.includes("response modalities"));

      if (!shouldTryNextModel) {
        break;
      }
    }

    let generatedImage: string | null = null;

    if (response) {
      const data = await response.json();
      generatedImage = extractGeminiImage(data);

      if (!generatedImage) {
        console.error("No image in Gemini response:", JSON.stringify(data).substring(0, 500));
      }
    }

    if (!generatedImage) {
      const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

      if (LOVABLE_API_KEY) {
        generatedImage = await tryLovableFallback(prompt, inputImageUrl, LOVABLE_API_KEY);
      } else {
        console.warn("LOVABLE_API_KEY is not configured; skipping fallback image generation");
      }
    }

    if (!generatedImage) {
      if (!response) {
        if (sawQuotaError) {
          return new Response(
            JSON.stringify({
              error:
                "Image generation is temporarily rate-limited. Please retry in a minute.",
            }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (sawApiKeyError) {
          return new Response(
            JSON.stringify({ error: "AI service configuration error. Please contact support." }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (sawModalityError) {
          return new Response(
            JSON.stringify({
              error:
                "The configured AI models do not currently support image output. Please contact support.",
            }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (lastStatus === 404) {
          return new Response(
            JSON.stringify({
              error:
                "No compatible image model was found for the current AI configuration.",
            }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ error: "Failed to generate portrait. Please try again." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          error: "We couldn't generate a portrait from this photo. Please try a clearer, front-facing selfie.",
        }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Portrait generated successfully");
    return new Response(
      JSON.stringify({ imageUrl: generatedImage }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("generate-portrait error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
