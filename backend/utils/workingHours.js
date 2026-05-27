// Calculate working hours between two DATETIME strings
function calculateWorkingHours(checkInTime, checkOutTime) {
  const diffMinutes = (new Date(checkOutTime) - new Date(checkInTime)) / (1000 * 60);
  const hours = diffMinutes / 60;
  return Math.round(hours * 100) / 100; // round to 2 decimals
}

module.exports = { calculateWorkingHours };