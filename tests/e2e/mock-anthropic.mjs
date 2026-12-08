// A minimal stand-in for the Anthropic Messages streaming endpoint, used only by e2e tests so the
// mentor flow can run without a real API key. Records each request body to MOCK_LOG.
import http from "node:http";
import fs from "node:fs";

const port = Number(process.env.MOCK_PORT ?? 4010);
const log = process.env.MOCK_LOG ?? "/tmp/mock-anthropic.jsonl";

http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      fs.appendFileSync(log, body.replace(/\n/g, " ") + "\n");
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
      const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
      send("message_start", { message: { id: "msg_mock", type: "message", role: "assistant", model: "mock", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 0 } } });
      send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
      for (const t of ["HAVING filters ", "groups after aggregation.\n\n", "```sql\nSELECT region, SUM(sales)\nFROM orders\nGROUP BY region\nHAVING SUM(sales) > 1000;\n```"])
        send("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } });
      send("content_block_stop", { index: 0 });
      send("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 20 } });
      send("message_stop", {});
      res.end();
    });
  })
  .listen(port, "127.0.0.1", () => console.log(`mock anthropic on ${port}`));
