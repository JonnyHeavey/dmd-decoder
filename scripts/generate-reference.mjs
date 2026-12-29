#!/usr/bin/env node
/**
 * Generates src/lib/dmd/reference.generated.ts from the NCBI RefSeq record for
 * the muscle isoform of dystrophin (Dp427m), the transcript that clinical DMD
 * reports are numbered against.
 *
 * Nothing in the generated file is typed by hand: exon boundaries and the
 * coding sequence come straight from the GenBank flat file.
 *
 *   node scripts/generate-reference.mjs            # fetch from NCBI
 *   node scripts/generate-reference.mjs record.gb  # use a local GenBank file
 */
import { readFile, writeFile } from "node:fs/promises";

const ACCESSION = "NM_004006.3";
const SOURCE_URL = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&id=${ACCESSION}&rettype=gb&retmode=text`;
const OUTPUT = new URL("../src/lib/dmd/reference.generated.ts", import.meta.url);

const EXPECTED_EXONS = 79;
const EXPECTED_PROTEIN_LENGTH = 3685;

async function loadRecord() {
  const localPath = process.argv[2];
  if (localPath) return readFile(localPath, "utf8");
  const response = await fetch(SOURCE_URL);
  if (!response.ok) throw new Error(`NCBI responded ${response.status}`);
  return response.text();
}

function parse(record) {
  const version = record.match(/^VERSION\s+(\S+)/m)?.[1];
  if (version !== ACCESSION) {
    throw new Error(`Expected ${ACCESSION}, got ${version}`);
  }

  const [, afterFeatures] = record.split(/^FEATURES.*$/m);
  const [features, origin] = afterFeatures.split(/^ORIGIN.*$/m);

  const exons = [...features.matchAll(/^ {5}exon\s+(\d+)\.\.(\d+)$/gm)].map(
    ([, start, end]) => [Number(start), Number(end)],
  );
  const cdsMatch = features.match(/^ {5}CDS\s+(\d+)\.\.(\d+)$/m);
  if (!cdsMatch) throw new Error("CDS feature not found");
  const cdsStart = Number(cdsMatch[1]);
  const cdsEnd = Number(cdsMatch[2]);

  const transcript = origin.replace(/[^acgt]/g, "").toUpperCase();
  const cds = transcript.slice(cdsStart - 1, cdsEnd);
  // Untranslated tail of exon 79. A frameshift near the end of the gene can
  // read past the normal stop codon, so translation needs this to find where
  // the shifted frame actually stops.
  const threePrimeUtr = transcript.slice(cdsEnd);

  // Each exon's coding portion in c. coordinates (1-based, inclusive).
  const codingRanges = exons.map(([start, end]) => [
    Math.max(start, cdsStart) - cdsStart + 1,
    Math.min(end, cdsEnd) - cdsStart + 1,
  ]);

  // Integrity checks: fail loudly rather than emit questionable data.
  if (exons.length !== EXPECTED_EXONS) {
    throw new Error(`Expected ${EXPECTED_EXONS} exons, found ${exons.length}`);
  }
  if (cds.length !== (EXPECTED_PROTEIN_LENGTH + 1) * 3) {
    throw new Error(`Unexpected CDS length ${cds.length}`);
  }
  if (!cds.startsWith("ATG")) throw new Error("CDS does not start with ATG");
  if (!["TAA", "TAG", "TGA"].includes(cds.slice(-3))) {
    throw new Error("CDS does not end with a stop codon");
  }
  codingRanges.forEach(([start, end], i) => {
    const expectedStart = i === 0 ? 1 : codingRanges[i - 1][1] + 1;
    if (start !== expectedStart || end < start) {
      throw new Error(`Exon ${i + 1} coding range is not contiguous`);
    }
  });
  if (codingRanges.at(-1)[1] !== cds.length) {
    throw new Error("Exon coding ranges do not cover the CDS");
  }

  return { codingRanges, cds, threePrimeUtr };
}

function render({ codingRanges, cds, threePrimeUtr }) {
  const rangeLines = [];
  for (let i = 0; i < codingRanges.length; i += 6) {
    rangeLines.push(
      `  ${codingRanges
        .slice(i, i + 6)
        .map(([s, e]) => `[${s}, ${e}]`)
        .join(", ")},`,
    );
  }
  const lines = (sequence) =>
    sequence
      .match(/.{1,60}/g)
      .map((line) => `  "${line}",`)
      .join("\n");

  return `// GENERATED FILE - do not edit by hand.
// Source: NCBI RefSeq ${ACCESSION} (Homo sapiens dystrophin, transcript variant Dp427m, MANE Select)
// Regenerate with: npm run generate:reference

/** RefSeq accession the exon numbering and coordinates refer to. */
export const REFERENCE_TRANSCRIPT = "${ACCESSION}";

/**
 * Coding portion of each exon in c. coordinates (1-based, inclusive), indexed
 * by exon number - 1. Exon 1 starts at the ATG (its 5' UTR is excluded) and
 * exon 79 ends at the stop codon (its 3' UTR is excluded).
 */
export const EXON_CODING_RANGES: readonly (readonly [number, number])[] = [
${rangeLines.join("\n")}
];

/** Full coding sequence (start codon through stop codon), ${cds.length} nucleotides. */
export const CODING_SEQUENCE: string = [
${lines(cds)}
].join("");

/**
 * 3' untranslated region that follows the stop codon (the rest of exon 79),
 * ${threePrimeUtr.length} nucleotides. Only needed to find where a shifted reading frame
 * stops when it runs past the normal end of the coding sequence.
 */
export const THREE_PRIME_UTR: string = [
${lines(threePrimeUtr)}
].join("");
`;
}

const record = await loadRecord();
await writeFile(OUTPUT, render(parse(record)));
console.log(`Wrote ${OUTPUT.pathname}`);
