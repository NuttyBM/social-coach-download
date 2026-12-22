import json
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from unittest import mock

import anthropic
import make_briefing as mb

FOUND = [{"title": "A", "url": "https://www.reuters.com/a"}, {"title": "B", "url": "https://sec.gov/x?id=7"}]


def story(topic, urls, sides=()):
    return {"topic": topic, "headline": "H", "facts": ["F"], "unsettled": "", "sides": list(sides), "why_it_matters": "",
            "opener": "", "question": "", "asked": "", "answer": "", "source_urls": urls}


def reply(*stories):
    return {"stories": list(stories), "terms": [], "idea_title": "", "idea": ""}


class Clean(unittest.TestCase):
    def test_keeps_only_links_the_search_returned(self):
        s = mb.clean(reply(story("war", ["https://reuters.com/a/?utm_source=x#top", "https://made-up.com/a", "https://sec.gov/x?id=7"])), FOUND)
        self.assertEqual(s["stories"][0]["sources"], FOUND)

    def test_drops_unsourced_and_repeated_and_orders(self):
        s = mb.clean(reply(story("business", ["https://sec.gov/x?id=7"]), story("war", ["https://sec.gov/x?id=8"]),
                           story("markets", ["https://reuters.com/a"]), story("markets", ["https://reuters.com/a"])), FOUND)
        self.assertEqual([x["topic"] for x in s["stories"]], ["markets", "business"])

    def test_hides_a_lone_side(self):
        one = {"who": "X", "says": "Y"}
        s = mb.clean(reply(story("war", ["https://reuters.com/a"], [one]), story("markets", ["https://reuters.com/a"], [one, one])), FOUND)
        self.assertEqual([len(x["sides"]) for x in s["stories"]], [2, 0])


def sse(blocks, stop):
    out = []

    def ev(kind, **data):
        out.append(f"event: {kind}\ndata: {json.dumps({'type': kind, **data})}\n\n")

    ev("message_start", message={"id": "msg_1", "type": "message", "role": "assistant", "model": mb.MODEL, "content": [],
                                 "stop_reason": None, "stop_sequence": None, "usage": {"input_tokens": 1, "output_tokens": 1}})
    for i, b in enumerate(blocks):
        ev("content_block_start", index=i, content_block={**b, "text": ""} if b["type"] == "text" else b)
        if b["type"] == "text":
            ev("content_block_delta", index=i, delta={"type": "text_delta", "text": b["text"]})
        ev("content_block_stop", index=i)
    ev("message_delta", delta={"stop_reason": stop, "stop_sequence": None, "container": {"id": "ctr_9", "expires_at": "2026-12-22T15:00:00Z"}},
       usage={"output_tokens": 5})
    ev("message_stop")
    return "".join(out).encode()


SEARCH = [{"type": "server_tool_use", "id": "srvtoolu_1", "name": "web_search", "input": {"query": "q"}},
          {"type": "web_search_tool_result", "tool_use_id": "srvtoolu_1", "content": [
              {"type": "web_search_result", "url": FOUND[0]["url"], "title": "A", "encrypted_content": "ENC", "page_age": None}]}]


class WholeRun(unittest.TestCase):
    def run_with(self, *replies):
        bodies, queue = [], list(replies)

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                bodies.append(json.loads(self.rfile.read(int(self.headers["content-length"]))))
                data = queue.pop(0)
                self.send_response(200)
                self.send_header("content-type", "text/event-stream")
                self.send_header("content-length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def log_message(self, *a):
                pass

        server = HTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        client = anthropic.Anthropic(api_key="k", base_url=f"http://127.0.0.1:{server.server_port}")
        with tempfile.NamedTemporaryFile("r", suffix=".json") as f, mock.patch.object(mb.anthropic, "Anthropic", lambda: client):
            mb.main(f.name)
            return json.load(open(f.name, encoding="utf-8")), bodies

    def test_paused_search_then_finish(self):
        text = {"type": "text", "text": json.dumps(reply(story("war", ["https://www.reuters.com/a"])))}
        out, bodies = self.run_with(sse(SEARCH, "pause_turn"), sse([text], "end_turn"))
        self.assertEqual(out["stories"][0]["sources"], [FOUND[0]])
        self.assertEqual((bodies[1]["container"], len(bodies[1]["messages"])), ("ctr_9", 2))
        self.assertIn("ENC", json.dumps(bodies[1]["messages"][1]))
        self.assertEqual(bodies[0]["fallbacks"], "default")

    def test_unfinished_or_unsourced_run_fails(self):
        text = {"type": "text", "text": json.dumps(reply(story("war", ["https://made-up.com"])))}
        for r in (sse(SEARCH, "schema_enforcement_failed"), sse([text], "end_turn")):
            with self.assertRaises(SystemExit):
                self.run_with(r)


if __name__ == "__main__":
    unittest.main()
