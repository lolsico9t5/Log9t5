import test from "node:test";
import assert from "node:assert/strict";
import { readPhotoForm } from "../lib/photo-form.js";

test("photo uploads enforce their size limit without a content length", async () => {
  let cancelled = false;
  const request = new Request("https://example.com", {method:"POST", duplex:"half",
    body:new ReadableStream({
      pull(controller) { controller.enqueue(new Uint8Array(1000000)); },
      cancel() { cancelled = true; },
    }),
  });
  await assert.rejects(readPhotoForm(request), error => error.status === 413);
  assert.equal(cancelled,true);
});
test("photo uploads accept multipart files and reject malformed bodies", async () => {
  const body = new FormData();
  body.set("photo",new Blob(["image"],{type:"image/jpeg"}),"food.jpg");
  const form = await readPhotoForm(new Request("https://example.com",{method:"POST",body}));
  assert.equal(await form.get("photo").text(),"image");
  await assert.rejects(readPhotoForm(new Request("https://example.com",{method:"POST",body:"invalid"})));
});
