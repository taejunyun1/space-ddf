import { handleRentalVerificationConfig } from '../../../src/server/rental-verification-config.mjs'

export function onRequestGet(context) {
  return handleRentalVerificationConfig(context)
}
