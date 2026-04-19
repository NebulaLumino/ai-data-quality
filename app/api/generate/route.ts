import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { dataset } = await request.json();
  if (!dataset) return Response.json({ error: "Dataset required" }, { status: 400 });

  const systemPrompt = `You are an expert data quality engineer. Return ONLY valid JSON: {
  "overallScore": number,
  "dimensions": [
    {"dimension": "string", "score": number, "weight": number, "issues": ["issue1"], "recommendations": ["rec1"]}
  ],
  "columnProfiles": [{"column": "string", "completeness": number, "uniqueness": number, "validity": number, "consistency": number, "timeliness": number, "issues": ["i1"], "dataType": "string", "nullCount": number, "uniqueCount": number, "minValue": "string", "maxValue": "string"}],
  "anomalies": [{"column": "string", "type": "string", "description": "string", "severity": "critical|high|medium|low", "affectedRows": number, "recommendedAction": "string"}],
  "dataQualityScorecard": {"grade": "string", "totalIssues": number, "criticalIssues": number, "passedChecks": number, "failedChecks": number},
  "improvementRoadmap": [{"priority": number, "dimension": "string", "action": "string", "estimatedImpact": "string", "effort": "low|medium|high"}]
}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Generate a data quality scorecard for this dataset:\n\n${dataset}` },
  ];

  const apiKey = process.env.OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "deepseek-chat", messages, temperature: 0.2 }),
  });

  if (!response.ok) return Response.json({ error: await response.text() }, { status: response.status });
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  try {
    return Response.json(JSON.parse(content));
  } catch {
    return Response.json({ raw: content });
  }
}
