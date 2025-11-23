chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "SUMMARIZE_TEXT") {
    summarize(msg.text).then(sendResponse);
    return true; // IMPORTANT for async
  }
});

async function summarize(text) {
  const apiKey = "YOUR_OPENAI_API_KEY";

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "user", content: "Summarize the following text:\n\n" + text },
        ],
      }),
    });

    const data = await res.json();

    return {
      summary: data.choices?.[0]?.message?.content || "No summary found.",
    };
  } catch (err) {
    return { error: "Failed to reach OpenAI API" };
  }
}
