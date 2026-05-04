export interface RunData {
  distanceKm: number;
  paceMinPerKm: string;
  durationMinutes: number;
  fileDate?: string;
}

export async function parseFitFileMock(file: File): Promise<RunData> {
  // Simulate network/parsing delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Generate plausible mock data based on file size/name to make it somewhat deterministic
  const nameLen = file.name.length;
  const size = file.size;

  const baseDistance = 5 + (size % 15) + (nameLen % 5) / 10;
  const distanceKm = Math.round(baseDistance * 100) / 100;
  
  const basePaceSeconds = 270 + (size % 90); // 4:30 to 6:00
  const paceMinutes = Math.floor(basePaceSeconds / 60);
  const paceSecs = basePaceSeconds % 60;
  const paceMinPerKm = `${paceMinutes}:${paceSecs.toString().padStart(2, '0')}`;
  
  const durationMinutes = Math.round((baseDistance * basePaceSeconds) / 60);

  return {
    distanceKm,
    paceMinPerKm,
    durationMinutes,
    fileDate: new Date().toISOString(),
  };
}
