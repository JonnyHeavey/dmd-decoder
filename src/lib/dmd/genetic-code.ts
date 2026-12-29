/** The standard genetic code, keyed by DNA codon (coding strand). */

export interface AminoAcid {
  readonly kind: "amino-acid";
  /** Three-letter abbreviation, e.g. "Leu". */
  readonly abbreviation: string;
  readonly name: string;
}

export interface StopSignal {
  readonly kind: "stop";
}

export type Translation = AminoAcid | StopSignal;

const STOP: StopSignal = { kind: "stop" };

const AMINO_ACIDS = {
  A: ["Ala", "Alanine"],
  R: ["Arg", "Arginine"],
  N: ["Asn", "Asparagine"],
  D: ["Asp", "Aspartic acid"],
  C: ["Cys", "Cysteine"],
  Q: ["Gln", "Glutamine"],
  E: ["Glu", "Glutamic acid"],
  G: ["Gly", "Glycine"],
  H: ["His", "Histidine"],
  I: ["Ile", "Isoleucine"],
  L: ["Leu", "Leucine"],
  K: ["Lys", "Lysine"],
  M: ["Met", "Methionine"],
  F: ["Phe", "Phenylalanine"],
  P: ["Pro", "Proline"],
  S: ["Ser", "Serine"],
  T: ["Thr", "Threonine"],
  W: ["Trp", "Tryptophan"],
  Y: ["Tyr", "Tyrosine"],
  V: ["Val", "Valine"],
} as const satisfies Record<string, readonly [string, string]>;

// Standard table in TCAG order: first base, then second, then third.
const BASES = "TCAG";
const TABLE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";

const CODONS = new Map<string, Translation>();
for (let i = 0; i < 64; i++) {
  const codon = BASES.charAt(i >> 4) + BASES.charAt((i >> 2) & 3) + BASES.charAt(i & 3);
  const letter = TABLE.charAt(i);
  if (letter === "*") {
    CODONS.set(codon, STOP);
  } else {
    const [abbreviation, name] = AMINO_ACIDS[letter as keyof typeof AMINO_ACIDS];
    CODONS.set(codon, { kind: "amino-acid", abbreviation, name });
  }
}

export function translateCodon(codon: string): Translation {
  const translation = CODONS.get(codon.toUpperCase());
  if (!translation) throw new Error(`Not a codon: "${codon}"`);
  return translation;
}

export function isStop(translation: Translation): translation is StopSignal {
  return translation.kind === "stop";
}
