import assert from "node:assert/strict";
import { test } from "node:test";
import { readInquiry } from "../lib/contact-intake.ts";

const valid = { name: " Persona de prueba ", contact: "TEST@example.invalid", topic: "vehiculos",
  message: " Quiero consultar este carro. ", vehicleSlug: "carro-sintetico", consent: "on" };

test("contact intake normalizes minimal fields and keeps exact vehicle context", () => {
  assert.deepEqual(readInquiry(valid), { name: "Persona de prueba", contact: "test@example.invalid",
    topic: "vehiculos", message: "Quiero consultar este carro.", vehicleSlug: "carro-sintetico" });
  assert.equal(readInquiry({ ...valid, contact: "+1 (813) 555-0101" })?.contact, "+18135550101");
});

test("contact intake rejects unexpected fields, missing consent and invalid input", () => {
  for (const patch of [{ name: "\u0000" }, { consent: "" }, { message: "x".repeat(1501) },
    { contact: "no-phone" }, { vehicleSlug: "../../admin" }, { topic: "cuenta" }, { extra: "injected" }]) {
    assert.equal(readInquiry({ ...valid, ...patch }), null);
  }
});
