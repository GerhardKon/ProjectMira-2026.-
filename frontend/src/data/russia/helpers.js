/**
 * Russia / Eurasia Historical Encyclopedia Helpers
 * Standards for MIRA Interactive Atlas.
 */

export const source = (label, url) => [{ label, url }];

/**
 * Validates basic required fields for an event
 */
export function validateEvent(event) {
  if (!event.id || typeof event.id !== 'string') throw new Error(`Missing or invalid id in event: ${JSON.stringify(event)}`);
  if (!event.title || typeof event.title !== 'string') throw new Error(`Missing or invalid title in ${event.id}`);
  if (typeof event.year !== 'number') throw new Error(`Invalid year in ${event.id}`);
  if (typeof event.latitude !== 'number' || event.latitude < -90 || event.latitude > 90) {
    throw new Error(`Invalid latitude in ${event.id}: ${event.latitude}`);
  }
  if (typeof event.longitude !== 'number' || event.longitude < -180 || event.longitude > 180) {
    throw new Error(`Invalid longitude in ${event.id}: ${event.longitude}`);
  }
  if (!event.locationName) throw new Error(`Missing locationName in ${event.id}`);
  if (!event.region) throw new Error(`Missing region in ${event.id}`);
  if (!event.description) throw new Error(`Missing description in ${event.id}`);
  if (!event.fullText) throw new Error(`Missing fullText in ${event.id}`);
  return true;
}
