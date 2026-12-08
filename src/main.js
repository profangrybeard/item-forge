const schema = {
  type: "object",
  properties: {
    name: { type: "string" },
    rarity: { type: "string", enum: ["common", "rare", "legendary"] },
    description: { type: "string" }
  },
  required: ["name", "rarity", "description"]
};

document.querySelector("#app").innerHTML = `
  <h1>Item Forge</h1>
  <p>
    <select id="model">
      <option>granite4.1:3b</option>
      <option>gemma4:e4b</option>
    </select>
    <button id="go">Make an item</button>
  </p>
  <pre id="out">Press the button.</pre>
`;

const out = document.querySelector("#out");

document.querySelector("#go").addEventListener("click", async () => {
  const model = document.querySelector("#model").value;
  out.textContent = "Asking " + model + "...";
  const started = performance.now();

  let res;
  try {
    res = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Invent one item for a fantasy game. Reply as JSON with name, rarity and description." }],
        stream: false,
        think: false,
        format: schema
      })
    });
  } catch (err) {
    out.textContent = "Can't reach the model: " + (err.name === "TimeoutError" ? "no answer in 30 seconds" : "Ollama is not running, or the browser blocked the request. Check the console (F12).");
    return;
  }

  if (!res.ok) {
    out.textContent = "Ollama said no: " + res.status + " " + (await res.text());
    return;
  }

  const data = await res.json();
  let item;
  try {
    item = JSON.parse(data.message.content);
  } catch {
    out.textContent = "Not JSON: " + data.message.content;
    return;
  }

  const ok = typeof item.name === "string"
    && schema.properties.rarity.enum.includes(item.rarity)
    && typeof item.description === "string";

  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  out.textContent = (ok ? "PASS" : "FAIL") + " in " + seconds + " s\n\n"
    + item.name + " (" + item.rarity + ")\n" + item.description;
});
document.querySelector("#out").style.whiteSpace = "pre-wrap";
