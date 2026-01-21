export type Phase = 0 | 1 | 2;

export type ExonNode = {
  id: number;
  length: number;
  startPhase: Phase;
  endPhase: Phase;
};

export type Deletion = {
  start: number;
  end: number;
};

export type Diagnosis = "Duchenne" | "Becker";
export type FrameStatus = "In-Frame" | "Out-of-Frame";

export type DiagnosisResult = {
  diagnosis: Diagnosis;
  frameStatus: FrameStatus;
  reason?: string;
};
