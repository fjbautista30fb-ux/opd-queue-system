import {
  maxCounts,
  Prefix,
  prefixPriority,
} from "../constants/sorting-pattern";
import { QueueItem } from "../store/queue/useInitialQueueListStore";

const getPrefix = (code: string): Prefix => {
  const prefix = code?.split("-")[1]; //T1-{getprefix[1]}-1
  if (["OA", "FL", "SW", "PR", "RG"].includes(prefix)) {
    return prefix as Prefix;
  }
  throw new Error(`Unknown prefix: ${prefix}`);
};

// Count only active patients (excluding done status)
const countActivePatients = (queue: QueueItem[]): Record<Prefix, number> => {
  const counts: Record<Prefix, number> = {
    OA: 0,
    FL: 0,
    SW: 0,
    PR: 0,
    RG: 0,
  };

  queue.forEach((p) => {
    // Only count patients that are not done
    if (p.status !== "done") {
      const prefix = getPrefix(p.queue_code);
      counts[prefix]++;
    }
  });

  return counts;
};

// Find the correct insertion position based on pattern
const findPatternBasedPosition = (
  queue: QueueItem[],
  newPatient: QueueItem,
  activeCounts: Record<Prefix, number>
): number => {
  const newPrefix = getPrefix(newPatient.queue_code);
  const servingIndex = queue.findIndex((p) => p.status === "serving");

  // If quota is not met for this prefix, insert in current pattern block
  if (activeCounts[newPrefix] < maxCounts[newPrefix]) {
    let insertIndex = queue.length;

    // Find the first position where a higher priority prefix appears
    for (let i = 0; i < queue.length; i++) {
      const currentPrefix = getPrefix(queue[i].queue_code);

      // If we encounter a higher priority prefix, insert before it
      if (
        prefixPriority.indexOf(currentPrefix) >
        prefixPriority.indexOf(newPrefix)
      ) {
        insertIndex = i;
        break;
      }
    }

    // Don't insert above serving patient
    if (servingIndex !== -1 && insertIndex <= servingIndex) {
      insertIndex = servingIndex + 1;
    }

    return insertIndex;
  } else {
    // Quota is met, insert in next cycle (after all current pattern blocks)
    let insertIndex = queue.length;

    // Find where the current pattern cycle ends
    const currentCycleCounts: Record<Prefix, number> = {
      OA: 0,
      FL: 0,
      SW: 0,
      PR: 0,
      RG: 0,
    };

    for (let i = 0; i < queue.length; i++) {
      const prefix = getPrefix(queue[i].queue_code);

      // Only count active patients for cycle detection
      if (queue[i].status !== "done") {
        currentCycleCounts[prefix]++;
      }

      // If any prefix exceeds its max count, we've reached the end of current cycle
      if (currentCycleCounts[prefix] > maxCounts[prefix]) {
        insertIndex = i;
        break;
      }
    }

    // Don't insert above serving patient
    if (servingIndex !== -1 && insertIndex <= servingIndex) {
      insertIndex = servingIndex + 1;
    }

    return insertIndex;
  }
};

// Sort the entire queue to make it pattern-compliant
export function sortQueue(queue: QueueItem[]): QueueItem[] {
  // Separate patients by prefix and status
  const patientsByPrefix: Record<Prefix, QueueItem[]> = {
    OA: [],
    FL: [],
    SW: [],
    PR: [],
    RG: [],
  };

  // Group patients by prefix
  queue.forEach((patient) => {
    const prefix = getPrefix(patient.queue_code);
    patientsByPrefix[prefix].push(patient);
  });

  // Sort each prefix group by queue number
  Object.keys(patientsByPrefix).forEach((prefix) => {
    patientsByPrefix[prefix as Prefix].sort((a, b) => {
      const aNum = parseInt(a.queue_code.split("-")[2]);
      const bNum = parseInt(b.queue_code.split("-")[2]);
      return aNum - bNum;
    });
  });

  const sortedQueue: QueueItem[] = [];
  const servingIndex = queue.findIndex((p) => p.status === "serving");

  // Track which patients have been added to current cycle
  const addedToCurrentCycle = new Set<string>();

  // First, add patients following the pattern priority for current cycle (excluding SW)
  for (const priorityPrefix of prefixPriority) {
    // Skip SW for now, we'll handle it separately
    if (priorityPrefix === "SW") continue;

    const patients = patientsByPrefix[priorityPrefix];
    let currentCycleCount = 0;

    for (const patient of patients) {
      // Skip done patients for counting
      if (patient.status !== "done") {
        currentCycleCount++;
      }

      // If we haven't exceeded the max count for this prefix, add to current cycle
      if (currentCycleCount <= maxCounts[priorityPrefix]) {
        sortedQueue.push(patient);
        addedToCurrentCycle.add(patient.id);
      }
    }
  }

  // Now add overflow patients to the next cycle (excluding SW)
  for (const priorityPrefix of prefixPriority) {
    // Skip SW for now, we'll handle it separately
    if (priorityPrefix === "SW") continue;

    const patients = patientsByPrefix[priorityPrefix];

    for (const patient of patients) {
      // If this patient was already added to current cycle, skip
      if (addedToCurrentCycle.has(patient.id)) {
        continue;
      }

      // This patient goes to next cycle
      sortedQueue.push(patient);
    }
  }

  // Now handle SW patients with alternation
  const swPatients = patientsByPrefix["SW"];
  if (swPatients.length > 0) {
    // Create a new array with SW patients distributed alternately
    const finalQueue: QueueItem[] = [];
    let swIndex = 0;
    let normalIndex = 0;

    // Distribute SW patients alternately with normal patients
    while (swIndex < swPatients.length || normalIndex < sortedQueue.length) {
      // Add normal patient first (if available)
      if (normalIndex < sortedQueue.length) {
        finalQueue.push(sortedQueue[normalIndex]);
        normalIndex++;
      }

      // Add SW patient next (if available)
      if (swIndex < swPatients.length) {
        finalQueue.push(swPatients[swIndex]);
        swIndex++;
      }
    }

    // Replace the sorted queue with the final alternated queue
    sortedQueue.length = 0;
    sortedQueue.push(...finalQueue);
  }

  // Respect serving patient position
  if (servingIndex !== -1) {
    const servingPatient = queue[servingIndex];
    const servingPatientIndex = sortedQueue.findIndex(
      (p) => p.id === servingPatient.id
    );

    if (servingPatientIndex !== -1) {
      // Remove serving patient from current position
      sortedQueue.splice(servingPatientIndex, 1);

      // Insert serving patient at the top (or after any other serving patients)
      let insertIndex = 0;
      for (let i = 0; i < sortedQueue.length; i++) {
        if (sortedQueue[i].status === "serving") {
          insertIndex = i + 1;
        }
      }
      sortedQueue.splice(insertIndex, 0, servingPatient);
    }
  }

  return sortedQueue;
}

export function insertPatient(
  queue: QueueItem[],
  newPatient: QueueItem
): QueueItem[] {
  // Count active patients (excluding done status)
  const activeCounts = countActivePatients(queue);

  // Find the correct insertion position based on pattern
  const insertIndex = findPatternBasedPosition(queue, newPatient, activeCounts);

  // Insert the patient at the calculated position
  const updatedQueue = [...queue];
  updatedQueue.splice(insertIndex, 0, newPatient);

  return updatedQueue;
}
