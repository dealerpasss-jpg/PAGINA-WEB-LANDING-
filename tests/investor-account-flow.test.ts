import assert from "node:assert/strict";
import test from "node:test";
import { INVESTOR_HOME, isInvestorDestination, registrationDestination, registrationProblem, signupFailureCode } from "../lib/academy/account-flow.ts";

test("investor signup returns to the private portfolio, not academy onboarding", () => {
  for (const dest of [INVESTOR_HOME, INVESTOR_HOME + "?status=sold", INVESTOR_HOME + "/one"]) {
    assert.equal(isInvestorDestination(dest), true);
    assert.equal(registrationDestination(dest), INVESTOR_HOME);
  }
  assert.equal(isInvestorDestination(INVESTOR_HOME + "-different"), false);
});
test("academy signup preserves profile onboarding and selected plan", () => {
  assert.equal(registrationDestination("/mi-cuenta?plan=starter"), "/mi-cuenta/perfil?welcome=1&next=%2Fmi-cuenta%3Fplan%3Dstarter");
});
test("signup diagnostics redact unknown codes and explain email-delivery errors", () => {
  assert.match(registrationProblem("email_address_not_authorized", 400), /confirmación/);
  assert.match(registrationProblem("over_email_send_rate_limit", 429), /límite/);
  assert.match(registrationProblem("weak_password", 422), /12/);
  assert.equal(signupFailureCode("test@example.com"), "unknown");
});

import { safeNext } from "../lib/academy/policy.ts";

test("post-auth destinations reject control characters and external URLs", () => {
  assert.equal(safeNext("/mi-cuenta/inversiones"), "/mi-cuenta/inversiones");
  assert.equal(safeNext("https://example.com"), "/mi-cuenta");
  assert.equal(safeNext("/mi-cuenta\t"), "/mi-cuenta");
});
