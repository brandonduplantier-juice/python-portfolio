// New independent portfolio functions. No private application code.
export function validateCatalog({sku,price,stock}) {
  const errors=[];
  if(typeof sku!=='string'||!sku.trim())errors.push('SKU is required');
  if(price==null||String(price).trim()===''||!Number.isFinite(Number(price))||Number(price)<0)errors.push('Price must be a nonnegative number');
  if(stock==null||String(stock).trim()===''||!Number.isSafeInteger(Number(stock))||Number(stock)<0)errors.push('Stock must be a nonnegative whole number');
  return {valid:errors.length===0,errors};
}
export function previewState(colour,intensity) {
  if(!/^#[0-9a-f]{6}$/i.test(colour)||!Number.isFinite(Number(intensity))||Number(intensity)<0||Number(intensity)>100)throw new Error('Invalid example state');
  return {colour:colour.toLowerCase(),intensity:Number(intensity)};
}
