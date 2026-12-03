// Independent synthetic portfolio examples. No private project engines or live authority.
export function resourceGate({available,requested,dependency,permission}) {
  if (![available,requested].every(n=>Number.isFinite(n)&&n>=0)) throw new RangeError('Use known, nonnegative resource units.');
  if (!permission) return {state:'held',reason:'Permission is required before assignment.'};
  if (!dependency) return {state:'held',reason:'A required dependency is not complete.'};
  if (requested>available) return {state:'held',reason:'The request exceeds the available budget.'};
  return {state:'eligible',reason:'Eligible in this toy model. No task or provider is launched.'};
}
export function publicationGate({evidence,approval,privateRecord,outdated}) {
  if (privateRecord) return {state:'private',reason:'Private evidence must remain private.'};
  if (outdated) return {state:'held',reason:'The claim was invalidated. Old approval cannot publish it.'};
  if (!evidence) return {state:'candidate',reason:'A commit is a signal, not a verified accomplishment.'};
  if (!approval) return {state:'review',reason:'Verified evidence still needs founder review of exact public wording.'};
  return {state:'proposal',reason:'A sanitized proposal may be prepared. Approval does not deploy it.'};
}
