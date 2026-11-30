import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  goals: z.string().trim().min(3).max(500),
  minutes: z.number().int().min(15).max(600),
  missions: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        location: z.string(),
        distance_km: z.number(),
        points: z.number(),
        joined: z.boolean(),
      }),
    )
    .max(50),
});

export interface Recommendation {
  missionId: string;
  reason: string;
}
export type RecommendResult = { recommendations: Recommendation[]; error?: string };

export const recommendMissions = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<RecommendResult> => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const open = data.missions.filter((m) => !m.joined);
    if (open.length === 0) return { recommendations: [], error: "You've already joined every mission." };
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You are a volunteering coach for HeroPulse. Recommend 1 to 3 missions from the given list that best fit the member's fitness goals and available time. Consider physical activity of each mission (walking, lifting, bending, standing) and travel distance. Only use mission ids from the list. Each reason is one friendly sentence under 25 words, addressed to the member.",
        input: [
          {
            role: "user",
            content: `Fitness goals: ${data.goals}\nAvailable time per session: ${data.minutes} minutes\nMissions:\n${JSON.stringify(open.map(({ joined: _j, ...m }) => m))}`,
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "recommendations",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["recommendations"],
              properties: {
                recommendations: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["missionId", "reason"],
                    properties: { missionId: { type: "string" }, reason: { type: "string" } },
                  },
                },
              },
            },
          },
        },
      });
      let text = "";
      for (const item of res.output ?? []) {
        if (item.type === "message") {
          for (const c of item.content) {
            if (c.type === "output_text") text += c.text;
            else if (c.type === "refusal") return { recommendations: [], error: "We couldn't make a suggestion for that. Try rewording your goals." };
          }
        }
      }
      const parsed = z
        .object({ recommendations: z.array(z.object({ missionId: z.string(), reason: z.string() })) })
        .parse(JSON.parse(text));
      const ids = new Set(open.map((m) => m.id));
      return { recommendations: parsed.recommendations.filter((r) => ids.has(r.missionId)).slice(0, 3) };
    } catch (e) {
      if (e instanceof GatewayError) {
        console.error("recommendMissions gateway error", e.code, e.httpStatus, e.ids);
        if (e.httpStatus === 429) return { recommendations: [], error: "Lots of heroes asking right now. Please try again in a minute." };
        if (e.httpStatus === 402) return { recommendations: [], error: "AI suggestions are paused right now. Please try later." };
      } else console.error("recommendMissions failed", e);
      return { recommendations: [], error: "Something went wrong getting suggestions. Please try again." };
    }
  });
