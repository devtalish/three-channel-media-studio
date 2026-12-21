import {quotaAllows} from "./pipeline.js";
export function providerEnabled(config={}) {
  return config.enabled===true && config.state==="free_tier_enabled" && config.verifiedFreeTier===true;
}
export function assertProviderCall({config={},quota={},units=1,zeroSpendOnly=true}) {
  if (!providerEnabled(config)) throw new Error("PROVIDER_NOT_ENABLED_OR_FREE_TIER_NOT_VERIFIED");
  if (!quotaAllows({...quota,state:config.state,estimatedUnits:units,zeroSpendOnly})) throw new Error("PROVIDER_QUOTA_EXHAUSTED");
  return true;
}
export function createProviderRegistry(config={}) {
  const entries=new Map();
  for (const [name,adapter] of Object.entries(config.adapters||{})) {
    if (!/^[a-z0-9_-]{2,64}$/i.test(name) || !adapter || typeof adapter.generate!=="function") throw new TypeError("INVALID_PROVIDER_ADAPTER");
    entries.set(name,adapter);
  }
  return Object.freeze({
    names:()=>[...entries.keys()],
    async generate(name,input,guard) {
      const adapter=entries.get(name);
      if (!adapter) throw new Error("PROVIDER_NOT_REGISTERED");
      assertProviderCall(guard);
      return adapter.generate(input);
    }
  });
}
