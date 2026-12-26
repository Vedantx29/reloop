// The whole decision logic. Simple on purpose, so you can explain it to judges.
export function suggest({ age, condition, faults }) {
  if (condition === 'working' && faults.length === 0 && age < 7)
    return { choice: 'reuse', reason: 'It works, has no listed faults and is under 7 years old.' }
  if (age >= 7)
    return { choice: 'recycle', reason: 'It is 7 years old or more, so repair is less likely to be worthwhile.' }
  if (faults.includes('water') || faults.includes('board'))
    return { choice: 'recycle', reason: 'Water damage or no power is often costly to repair. A technician could confirm.' }
  if (faults.length > 0)
    return { choice: 'repair', reason: 'The listed faults are commonly repairable on a newer device.' }
  if (condition === 'dead')
    return { choice: 'recycle', reason: 'It does not work and no repairable fault is listed.' }
  return { choice: 'repair', reason: 'It partly works. Ask a repairer to check it first.' }
}

export function checkListing(listing, registry) {
  if (!listing.regNo) return { ok: false, reason: 'No registration number given.' }
  if (!registry.includes(listing.regNo)) return { ok: false, reason: 'Registration number not found in the list.' }
  if (!listing.checkedOn) return { ok: false, reason: 'No date for when the evidence was checked.' }
  return { ok: true, reason: `Number found in the sample list, checked ${listing.checkedOn}.` }
}
