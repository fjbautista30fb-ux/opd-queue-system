export default function getPatientTypePrefix(patientType: string) {
  const ptype = patientType.toUpperCase();

  const groupMappings: { [key: string]: string[] } = {
    RG: ["REGULAR"],
    SW: ["STRETCHER BORNE", "WHEELCHAIR BORNE"],
    PR: ["PREGNANT", "SENIOR CITIZEN", "PWD"],
    FL: ["FASTLANE"],
  };

  for (const [prefix, types] of Object.entries(groupMappings)) {
    if (types.includes(ptype)) return prefix;
  }

  return "N/A";
}
