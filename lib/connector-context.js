import { AsyncLocalStorage } from "node:async_hooks";
// Capture the trusted capability before Vinext derives its revalidation context,
// which does not retain custom execution-context props. Never share across requests.
const bindings = new AsyncLocalStorage();
export function runWithConnectorBinding(binding, run, context) {
  return bindings.run({ binding, context }, run);
}
export function getConnectorBinding() {
  return bindings.getStore()?.binding;
}
export function finishAfterResponse(task) {
  bindings.getStore().context.waitUntil(task);
}
