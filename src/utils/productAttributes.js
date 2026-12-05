import { parseListValue } from './catalog';

const attributeLabel = (key) =>
  String(key || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();

export const getProductAttributes = (product) => {
  const colors = parseListValue(product.colors);
  const sizes = parseListValue(product.sizes);
  const entries = [
    ['Material', product.material],
    ['Fabric', product.fabric],
    ['Color', colors.length ? colors : product.color],
    ['Size', sizes.length ? sizes : product.size_options],
    ['Dimensions', product.dimensions],
    ['Weight', product.weight],
    ['Chain Length', product.chain_length],
    ['Craft', product.craft || product.technique || product.craftsmanship],
    ['Artwork', product.artwork_details || product.print_details || product.print],
    ['Work', product.work || product.embellishment],
    ['Occasion', product.occasion],
    ['Care Instructions', product.care_instructions || product.care],
    ...Object.entries(product.attributes || {}),
    ...(Array.isArray(product.details)
      ? product.details
          .filter((detail) => detail && typeof detail === 'object')
          .map((detail) => [detail.label, detail.value])
      : []),
  ];
  const labels = new Set();

  return entries.reduce((attributes, [rawLabel, rawValue]) => {
    const label = attributeLabel(rawLabel);
    const value = parseListValue(rawValue).join(', ');
    const key = label.toLowerCase();

    if (label && value && !labels.has(key)) {
      labels.add(key);
      attributes.push({ label, value });
    }

    return attributes;
  }, []);
};

export const getCraftAttributes = (attributes) =>
  attributes.filter(({ label }) =>
    /craft|artwork|technique|work|print|embellishment/i.test(label)
  );
