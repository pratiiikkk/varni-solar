import { test } from "node:test";
import assert from "node:assert/strict";
import { createPdfJob } from "./job.ts";
import { createQuotation } from "../quotation/state.ts";
const source = () => ({
  draft: createQuotation().draft,
  brand: {
    name: "Varni",
    phone: "",
    email: "",
    address: "",
    logo: "logo",
    banner: "banner",
  },
});
test("preview and download receive the same byte instance from one render", async () => {
  let calls = 0;
  const bytes = new Uint8Array([37, 80, 68, 70]);
  const job = createPdfJob(source(), async () => {
    calls++;
    return bytes;
  });
  const [preview, download] = await Promise.all([
    job.getBytes(),
    job.getBytes(),
  ]);
  assert.equal(calls, 1);
  assert.equal(preview, download);
  assert.equal(preview, bytes);
  assert.equal(await job.getBytes(), bytes);
  assert.equal(calls, 1);
});
test("each revision freezes its draft and branding and cannot overwrite another job", async () => {
  const input = source();
  const old = createPdfJob(input, async (snapshot) =>
    new TextEncoder().encode(snapshot.draft.plans[0].name),
  );
  input.draft.plans[0].name = "Updated";
  input.brand.name = "Changed";
  const next = createPdfJob(input, async (snapshot) =>
    new TextEncoder().encode(snapshot.draft.plans[0].name),
  );
  assert.equal(new TextDecoder().decode(await old.getBytes()), "Premium");
  assert.equal(new TextDecoder().decode(await next.getBytes()), "Updated");
  assert.equal(old.source.brand.name, "Varni");
});
test("failed generation can retry and then reuse its successful bytes", async () => {
  let calls = 0;
  const job = createPdfJob(source(), async () => {
    if (++calls === 1) throw Error("temporary failure");
    return new Uint8Array([1]);
  });
  await assert.rejects(job.getBytes(), /temporary failure/);
  assert.deepEqual(await job.getBytes(), new Uint8Array([1]));
  await job.getBytes();
  assert.equal(calls, 2);
});

test("bill preview and download share a frozen bill revision", async () => {
  const input = source();
  input.bill = { number: "B-001", items: [{ rate: "100" }] };
  const job = createPdfJob(input, async (snapshot) =>
    new TextEncoder().encode(JSON.stringify(snapshot.bill)),
  );
  input.bill.items[0].rate = "999";
  const [preview, download] = await Promise.all([
    job.getBytes(),
    job.getBytes(),
  ]);
  assert.equal(preview, download);
  assert.equal(
    JSON.parse(new TextDecoder().decode(preview)).items[0].rate,
    "100",
  );
});
