import type { Product, ProductUnit } from './store'

const toNumber = (value: unknown): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

// Unit conversion is a per-product opt-in. Anything else must behave exactly like before.
export const hasUnits = (product: Product | null | undefined): boolean =>
  Boolean(product && toNumber(product.has_unit_conversion) === 1 && product.units && product.units.length > 0)

export const getProductUnits = (product: Product | null | undefined): ProductUnit[] =>
  hasUnits(product) ? (product?.units ?? []) : []

// The dropdown opens on the flagged default unit, otherwise falls back to the base unit.
export const getDefaultUnit = (product: Product | null | undefined): ProductUnit | null => {
  const units = getProductUnits(product)
  if (units.length === 0) return null
  return (
    units.find((unit) => toNumber(unit.is_default_sale) === 1) ||
    units.find((unit) => unit.unit_role === 'base') ||
    units[0]
  )
}

export const findUnit = (product: Product | null | undefined, unitName?: string | null): ProductUnit | null => {
  if (!unitName) return null
  return getProductUnits(product).find((unit) => unit.unit_name === unitName) || null
}

// price if the unit defines one, otherwise base price × factor (same rule as the backend).
export const getUnitPrice = (product: Product | null | undefined, unit: ProductUnit | null): number => {
  const basePrice = toNumber(product?.price)
  if (!unit) return basePrice
  if (unit.price !== null && unit.price !== undefined && String(unit.price) !== '') return toNumber(unit.price)
  return basePrice * toNumber(unit.conversion_factor)
}

export const getUnitMultiplier = (unit: ProductUnit | null): number =>
  unit ? toNumber(unit.conversion_factor) || 1 : 1

// Base-unit stock a line will consume, used for the POS availability guard.
export const getBaseQuantity = (product: Product | null | undefined, quantity: number, unitName?: string | null): number => {
  const unit = findUnit(product, unitName)
  return quantity * getUnitMultiplier(unit)
}