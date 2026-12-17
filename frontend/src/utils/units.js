const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;

export const unitLabels = (units) => (units === 'imperial' ? { weight: 'lb', length: 'in' } : { weight: 'kg', length: 'cm' });

const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** metric (stored) -> display */
export const showWeight = (kg, units) => (kg == null ? null : units === 'imperial' ? round(kg / KG_PER_LB) : round(kg));
export const showLength = (cm, units) => (cm == null ? null : units === 'imperial' ? round(cm / CM_PER_IN) : round(cm));
/** display -> metric (stored) */
export const saveWeight = (v, units) => (v === '' || v == null ? undefined : units === 'imperial' ? round(Number(v) * KG_PER_LB, 2) : Number(v));
export const saveLength = (v, units) => (v === '' || v == null ? undefined : units === 'imperial' ? round(Number(v) * CM_PER_IN, 2) : Number(v));
