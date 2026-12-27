/**
 * Same batch labels used when instructors schedule exams.
 * Students must pick one of these so they only see their batch exams.
 */
const BATCHES = ["Batch 2023", "Batch 2024", "Batch 2025", "Batch 2026"];

const isValidBatch = (batch) => BATCHES.includes(batch);

module.exports = {
  BATCHES,
  isValidBatch,
};
