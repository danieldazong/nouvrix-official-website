import type { Category, CategoryId } from './types';

export const CATEGORIES: Category[] = [
  { id: 'product-strategy', label: 'Product Strategy', summary: 'Scoping, priorities and deciding what to build first.' },
  { id: 'custom-software', label: 'Custom Software', summary: 'Choosing, building and running software made for your business.' },
  { id: 'automation', label: 'Automation', summary: 'Finding the work worth automating and doing it well.' },
  { id: 'ai-engineering', label: 'AI Engineering', summary: 'Practical, reliable AI for real business tasks.' },
  { id: 'security-reliability', label: 'Security & Reliability', summary: 'Questions to ask so your software is safe and dependable.' },
  { id: 'company', label: 'Company', summary: 'How and why Nouvrix builds what it builds.' },
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return !!value && CATEGORIES.some((c) => c.id === value);
}
