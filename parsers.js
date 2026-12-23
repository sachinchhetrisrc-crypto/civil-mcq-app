/**
 * parsers.js — 100% Offline .docx, .pdf, Raw Text MCQ Parser & Duplicate Detector
 *
 * Works completely offline with ZERO external libraries or CDNs.
 * Uses native browser APIs (DecompressionStream, DOMParser, TextDecoder).
 * Note: Legacy binary .doc files are NOT supported — save them as .docx first.
 * Scanned/image-based PDFs have no embedded text — use the "Paste Raw Text" fallback.
 */

(function (global) {
  'use strict';

  // =========================================================================
  // 1. Normalization, Fingerprint Hash & Near-Duplicate Similarity
  // =========================================================================

  /**
   * Normalizes question text for deduplication:
   * - lowercase
   * - strip leading numbering prefixes (e.g., "Q1.", "Q. 12:", "1)", "Question 5.")
   * - collapse whitespace & trim
   * - remove non-alphanumeric noise for matching
   */
  function normalizeText(text) {
    if (!text) return '';
    let s = String(text)
      .replace(/^\s*(?:question|q\.?\s*no\.?|q)\s*\d+\s*[\.\)\:\-\]]?\s*/i, '')
      .replace(/^\s*\(?\d+\s*[\.\)\:\-\]]\s*/, '')
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s;
  }

  /**
   * Deterministic FNV-1a double hash fingerprint (works over HTTP LAN without crypto.subtle).
   */
  function computeFingerprint(normalizedText) {
    const str = String(normalizedText || '');
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + (i & 0xff);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `fp-${p1}${p2}-${str.length}`;
  }

  /**
   * Builds word-token set for Jaccard similarity.
   */
  function tokenize(normStr) {
    if (!normStr) return new Set();
    return new Set(normStr.split(' ').filter((w) => w.length > 1));
  }

  /**
   * Builds character bigram multiset for Dice coefficient.
   */
  function bigramCounts(normStr) {
    const map = new Map();
    const s = normStr.replace(/\s+/g, ' ');
    for (let i = 0; i < s.length - 1; i++) {
      const bg = s.slice(i, i + 2);
      map.set(bg, (map.get(bg) || 0) + 1);
    }
    return map;
  }

  /**
   * Returns a similarity score between 0 and 1 using max(Jaccard tokens, Dice bigrams).
   */
  function computeSimilarity(normA, normB) {
    if (!normA || !normB) return 0;
    if (normA === normB) return 1;

    // Word Jaccard
    const setA = tokenize(normA);
    const setB = tokenize(normB);
    let jaccard = 0;
    if (setA.size > 0 && setB.size > 0) {
      let inter = 0;
      for (const t of setA) {
        if (setB.has(t)) inter++;
      }
      jaccard = inter / (setA.size + setB.size - inter);
    }

    // Character Bigram Dice
    const bgA = bigramCounts(normA);
    const bgB = bigramCounts(normB);
    let dice = 0;
    const totalA = Math.max(0, normA.length - 1);
    const totalB = Math.max(0, normB.length - 1);
    if (totalA > 0 && totalB > 0) {
      let overlap = 0;
      for (const [bg, countA] of bgA.entries()) {
        const countB = bgB.get(bg);
        if (countB) overlap += Math.min(countA, countB);
      }
      dice = (2 * overlap) / (totalA + totalB);
    }

    return Math.max(jaccard, dice);
  }

  // =========================================================================
  // 2. Native Binary Decompression Helpers (for .docx ZIP & .pdf FlateDecode)
  // =========================================================================

  async function decompressStream(bytes, format) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Your browser does not support DecompressionStream. Use modern Chrome/Edge/Firefox or Paste Raw Text.');
    }
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const reader = ds.readable.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      out.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return out;
  }

  // =========================================================================
  // 3. Pure-JS .DOCX Extractor (ZIP Central Directory + word/document.xml)
  // =========================================================================

  function findZipEntry(bytes, targetName) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const decoder = new TextDecoder('utf-8');

    // Locate End of Central Directory signature (0x06054b50) from the tail
    let eocdOffset = -1;
    const minSearch = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minSearch; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Invalid .docx file (ZIP End of Central Directory not found).');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);

    for (let i = 0; i < totalEntries; i++) {
      if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const method = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);

      const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      if (name === targetName) {
        if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
          throw new Error('Corrupted ZIP local header in .docx file.');
        }
        const localNameLen = view.getUint16(localHeaderOffset + 26, true);
        const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
        const compressedData = bytes.subarray(dataStart, dataStart + compSize);
        return { method, data: compressedData };
      }

      cdOffset += 46 + nameLen + extraLen + commentLen;
    }

    return null;
  }

  /**
   * Extracts clean plain text (preserving paragraphs & line breaks) from a .docx File.
   */
  async function extractTextFromDocx(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    const entry = findZipEntry(bytes, 'word/document.xml');
    if (!entry) {
      throw new Error('Could not find word/document.xml inside this .docx file. Make sure it is a valid Word .docx document (not legacy .doc).');
    }

    let xmlBytes;
    if (entry.method === 0) {
      xmlBytes = entry.data;
    } else if (entry.method === 8) {
      xmlBytes = await decompressStream(entry.data, 'deflate-raw');
    } else {
      throw new Error(`Unsupported .docx compression method (${entry.method}). Try saving the file again in Word or use Paste Raw Text.`);
    }

    const xmlString = new TextDecoder('utf-8').decode(xmlBytes);
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'application/xml');

    if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
      throw new Error('Failed to parse word/document.xml in this .docx file.');
    }

    // Walk paragraphs (<w:p>) and extract runs (<w:t>), breaks (<w:br>), tabs (<w:tab>)
    const lines = [];
    const paragraphs = xmlDoc.getElementsByTagNameNS('*', 'p');

    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      let line = '';

      const walker = xmlDoc.createTreeWalker(p, NodeFilter.SHOW_ELEMENT, null);
      let node = walker.nextNode();
      while (node) {
        const local = node.localName;
        if (local === 't') {
          line += node.textContent || '';
        } else if (local === 'tab') {
          line += '\t';
        } else if (local === 'br' || local === 'cr') {
          line += '\n';
        }
        node = walker.nextNode();
      }

      const trimmed = line.replace(/\u00A0/g, ' ').trim();
      if (trimmed.length > 0) {
        lines.push(trimmed);
      } else {
        lines.push('');
      }
    }

    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // =========================================================================
  // 4. Pure-JS Text-Based .PDF Extractor (FlateDecode + Literal/Hex + CMap)
  // =========================================================================

  /**
   * Decodes a PDF literal string (...) handling escapes & octal sequences.
   */
  function decodePdfLiteralString(raw) {
    let out = '';
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === '\\' && i + 1 < raw.length) {
        const next = raw[++i];
        if (next === 'n') out += '\n';
        else if (next === 'r') out += '\r';
        else if (next === 't') out += '\t';
        else if (next === 'b') out += '\b';
        else if (next === 'f') out += '\f';
        else if (next === '(' || next === ')' || next === '\\') out += next;
        else if (next >= '0' && next <= '7') {
          let oct = next;
          if (i + 1 < raw.length && raw[i + 1] >= '0' && raw[i + 1] <= '7') oct += raw[++i];
          if (i + 1 < raw.length && raw[i + 1] >= '0' && raw[i + 1] <= '7') oct += raw[++i];
          out += String.fromCharCode(parseInt(oct, 8));
        } else if (next === '\n' || next === '\r') {
          if (next === '\r' && raw[i + 1] === '\n') i++;
        } else {
          out += next;
        }
      } else {
        out += ch;
      }
    }
    return out;
  }

  /**
   * Decodes a PDF hex string <...> (supports optional ToUnicode CMap lookup & UTF-16BE BOM).
   */
  function decodePdfHexString(hexStr, cmap) {
    const clean = hexStr.replace(/\s+/g, '');
    if (!clean) return '';

    // Check CMap first (common for Word/Docs exported PDFs)
    if (cmap && cmap.size > 0) {
      let mapped = '';
      let matchedAny = false;
      // Try 4-hex (2-byte CID) chunks first
      if (clean.length % 4 === 0) {
        let allOk = true;
        for (let i = 0; i < clean.length; i += 4) {
          const code = clean.slice(i, i + 4).toUpperCase();
          if (cmap.has(code)) {
            mapped += cmap.get(code);
            matchedAny = true;
          } else {
            allOk = false;
          }
        }
        if (allOk && matchedAny) return mapped;
      }
      // Try 2-hex (1-byte) chunks
      mapped = '';
      for (let i = 0; i < clean.length; i += 2) {
        const code = clean.slice(i, i + 2).toUpperCase().padEnd(2, '0');
        if (cmap.has(code)) {
          mapped += cmap.get(code);
          matchedAny = true;
        } else {
          const val = parseInt(code, 16);
          if (val >= 32 && val <= 126) mapped += String.fromCharCode(val);
        }
      }
      if (matchedAny) return mapped;
    }

    const padded = clean.length % 2 === 1 ? clean + '0' : clean;
    const bytes = new Uint8Array(padded.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(padded.slice(i * 2, i * 2 + 2), 16);
    }

    // UTF-16BE BOM
    if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
      return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    }

    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      if (b >= 32 && b <= 126) out += String.fromCharCode(b);
      else if (b === 10 || b === 13 || b === 9) out += ' ';
      else if (b >= 160) out += String.fromCharCode(b);
    }
    return out;
  }

  /**
   * Parses basic ToUnicode CMap sections (`beginbfchar` and `beginbfrange`).
   */
  function parseToUnicodeCMap(text, cmap) {
    // beginbfchar
    const bfCharRe = /beginbfchar([\s\S]*?)endbfchar/g;
    let m;
    while ((m = bfCharRe.exec(text)) !== null) {
      const pairRe = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let pm;
      while ((pm = pairRe.exec(m[1])) !== null) {
        const src = pm[1].toUpperCase();
        const dstHex = pm[2];
        let str = '';
        for (let i = 0; i < dstHex.length; i += 4) {
          const cp = parseInt(dstHex.slice(i, i + 4), 16);
          if (!Number.isNaN(cp)) str += String.fromCharCode(cp);
        }
        cmap.set(src, str);
      }
    }

    // beginbfrange
    const bfRangeRe = /beginbfrange([\s\S]*?)endbfrange/g;
    while ((m = bfRangeRe.exec(text)) !== null) {
      const rangeRe = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let rm;
      while ((rm = rangeRe.exec(m[1])) !== null) {
        const start = parseInt(rm[1], 16);
        const end = parseInt(rm[2], 16);
        const dstStart = parseInt(rm[3], 16);
        const width = rm[1].length;
        if (end - start <= 512) {
          for (let c = start; c <= end; c++) {
            const key = c.toString(16).toUpperCase().padStart(width, '0');
            cmap.set(key, String.fromCharCode(dstStart + (c - start)));
          }
        }
      }
    }
  }

  /**
   * Extracts readable lines from a decompressed PDF content stream.
   */
  function extractTextFromPdfStream(content, cmap) {
    const btBlocks = content.match(/BT[\s\S]*?ET/g);
    if (!btBlocks) return '';

    const outputLines = [];
    for (const block of btBlocks) {
      let currentLine = '';
      let i = 0;
      const len = block.length;

      while (i < len) {
        const ch = block[i];

        // Skip PDF comments
        if (ch === '%') {
          while (i < len && block[i] !== '\n' && block[i] !== '\r') i++;
          continue;
        }

        // Literal string (...)
        if (ch === '(') {
          let depth = 1;
          let raw = '';
          i++;
          while (i < len && depth > 0) {
            if (block[i] === '\\' && i + 1 < len) {
              raw += block[i] + block[i + 1];
              i += 2;
              continue;
            }
            if (block[i] === '(') depth++;
            else if (block[i] === ')') {
              depth--;
              if (depth === 0) {
                i++;
                break;
              }
            }
            raw += block[i++];
          }
          currentLine += decodePdfLiteralString(raw);
          continue;
        }

        // Hex string <...> (not dictionary << >>)
        if (ch === '<' && block[i + 1] !== '<') {
          let hex = '';
          i++;
          while (i < len && block[i] !== '>') {
            hex += block[i++];
          }
          i++;
          currentLine += decodePdfHexString(hex, cmap);
          continue;
        }

        // Array TJ [...]
        if (ch === '[') {
          i++;
          while (i < len && block[i] !== ']') {
            if (block[i] === '(') {
              let depth = 1;
              let raw = '';
              i++;
              while (i < len && depth > 0) {
                if (block[i] === '\\' && i + 1 < len) {
                  raw += block[i] + block[i + 1];
                  i += 2;
                  continue;
                }
                if (block[i] === '(') depth++;
                else if (block[i] === ')') {
                  depth--;
                  if (depth === 0) {
                    i++;
                    break;
                  }
                }
                raw += block[i++];
              }
              currentLine += decodePdfLiteralString(raw);
            } else if (block[i] === '<' && block[i + 1] !== '<') {
              let hex = '';
              i++;
              while (i < len && block[i] !== '>') hex += block[i++];
              i++;
              currentLine += decodePdfHexString(hex, cmap);
            } else if (block[i] === '-' || (block[i] >= '0' && block[i] <= '9')) {
              let numStr = '';
              while (i < len && (block[i] === '-' || block[i] === '.' || (block[i] >= '0' && block[i] <= '9'))) {
                numStr += block[i++];
              }
              const kerning = parseFloat(numStr);
              // Large negative adjustment in TJ indicates a word space
              if (kerning <= -150 && !currentLine.endsWith(' ')) {
                currentLine += ' ';
              }
            } else {
              i++;
            }
          }
          i++;
          continue;
        }

        // Line-break operators: T*, Td, TD, Tm, '
        if (block.slice(i, i + 2) === 'T*' && /\s/.test(block[i - 1] || ' ')) {
          if (currentLine.trim()) outputLines.push(currentLine.trim());
          currentLine = '';
          i += 2;
          continue;
        }
        if ((block.slice(i, i + 2) === 'Td' || block.slice(i, i + 2) === 'TD' || block.slice(i, i + 2) === 'Tm') &&
            /\s/.test(block[i - 1] || ' ') &&
            (i + 2 >= len || /[\s\(\[<]/.test(block[i + 2]))) {
          // Inspect preceding Y shift if Td/TD to avoid breaking inline spans unnecessarily
          const prevChunk = block.slice(Math.max(0, i - 30), i).trim().split(/\s+/);
          const yVal = parseFloat(prevChunk[prevChunk.length - 1]);
          if (block.slice(i, i + 2) === 'Tm' || Math.abs(yVal) >= 4) {
            if (currentLine.trim()) outputLines.push(currentLine.trim());
            currentLine = '';
          } else if (currentLine && !currentLine.endsWith(' ')) {
            currentLine += ' ';
          }
          i += 2;
          continue;
        }

        i++;
      }

      if (currentLine.trim()) outputLines.push(currentLine.trim());
    }

    return outputLines.join('\n');
  }

  /**
   * Locates and decompresses PDF streams and returns extracted text.
   */
  async function extractTextFromPdf(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const latin1 = new TextDecoder('latin1').decode(bytes);

    if (!latin1.startsWith('%PDF-')) {
      throw new Error('This file does not appear to be a valid PDF document.');
    }

    const decodedStreams = [];
    const cmap = new Map();

    // Scan for `stream` ... `endstream` sections
    const streamToken = 'stream';
    const endToken = 'endstream';
    let pos = 0;

    while (pos < latin1.length) {
      const sIdx = latin1.indexOf(streamToken, pos);
      if (sIdx === -1) break;

      // Ensure it's the PDF keyword `stream`, not part of another word like `endstream`
      const charBefore = sIdx > 0 ? latin1[sIdx - 1] : '\n';
      if (/[A-Za-z]/.test(charBefore)) {
        pos = sIdx + streamToken.length;
        continue;
      }

      let dataStart = sIdx + streamToken.length;
      if (latin1[dataStart] === '\r' && latin1[dataStart + 1] === '\n') dataStart += 2;
      else if (latin1[dataStart] === '\n' || latin1[dataStart] === '\r') dataStart += 1;
      else {
        pos = sIdx + streamToken.length;
        continue;
      }

      const eIdx = latin1.indexOf(endToken, dataStart);
      if (eIdx === -1) break;

      let dataEnd = eIdx;
      if (latin1[dataEnd - 1] === '\n') dataEnd--;
      if (latin1[dataEnd - 1] === '\r') dataEnd--;

      const dictBefore = latin1.slice(Math.max(0, sIdx - 400), sIdx);
      const isFlate = /\/FlateDecode\b/.test(dictBefore);
      const isImage = /\/Subtype\s*\/Image\b/.test(dictBefore);

      if (!isImage && dataEnd > dataStart) {
        const rawSlice = bytes.subarray(dataStart, dataEnd);
        let textContent = '';
        if (isFlate) {
          try {
            const out = await decompressStream(rawSlice, 'deflate');
            textContent = new TextDecoder('latin1').decode(out);
          } catch (_) {
            // Fallback: try deflate-raw skipping 2-byte zlib header if present
            try {
              const stripped = rawSlice.length > 2 ? rawSlice.subarray(2) : rawSlice;
              const out = await decompressStream(stripped, 'deflate-raw');
              textContent = new TextDecoder('latin1').decode(out);
            } catch (__) {
              textContent = '';
            }
          }
        } else {
          textContent = new TextDecoder('latin1').decode(rawSlice);
        }

        if (textContent) {
          if (textContent.includes('beginbfchar') || textContent.includes('beginbfrange')) {
            parseToUnicodeCMap(textContent, cmap);
          }
          decodedStreams.push(textContent);
        }
      }

      pos = eIdx + endToken.length;
    }

    const parts = [];
    for (const s of decodedStreams) {
      if (s.includes('BT') && s.includes('ET')) {
        const t = extractTextFromPdfStream(s, cmap);
        if (t.trim()) parts.push(t.trim());
      }
    }

    const result = parts.join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

    if (result.replace(/\s+/g, '').length < 25) {
      throw new Error(
        'No readable text could be extracted from this PDF. It is likely a scanned/image-based PDF or uses custom font encoding. Please use the "Paste Raw Text" fallback below, or convert the PDF to .docx.'
      );
    }

    return result;
  }

  // =========================================================================
  // 5. Smart MCQ Text Parser (Multi-Format + Separate Answer Key Support)
  // =========================================================================

  /**
   * Parses an optional trailing Answer Key section (e.g. "Answer Key\n1. B  2. A  3-C").
   * Returns { bodyText, answerKeyMap }.
   */
  function splitAnswerKeySection(rawText) {
    const keyHeaderRe = /(?:^|\n)\s*(?:answer\s*key|answers|correct\s*answers|key)\s*[:\-]?\s*(?:\n|$)/i;
    const match = keyHeaderRe.exec(rawText);
    const answerKeyMap = new Map();

    if (!match) {
      return { bodyText: rawText, answerKeyMap };
    }

    const bodyText = rawText.slice(0, match.index).trim();
    const keySection = rawText.slice(match.index + match[0].length);

    // Match patterns like "1. B", "1) b", "1-C", "Q1: (D)", "12. a"
    const pairRe = /(?:Q\.?\s*)?(\d{1,4})\s*[\.\)\:\-\s]\s*\(?([A-Da-d])\)?(?=\s|,|;|$)/g;
    let pm;
    while ((pm = pairRe.exec(keySection)) !== null) {
      answerKeyMap.set(String(Number(pm[1])), pm[2].toUpperCase());
    }

    return { bodyText, answerKeyMap };
  }

  /**
   * Splits inline options like "A) foo B) bar C) baz D) qux" into separate lines.
   */
  function expandInlineOptions(blockText) {
    return blockText
      .replace(/([^\n])\s+(?=\(?[A-Da-d][\)\.\]]\s+|\*[A-Da-d][\)\.\]]\s+)/g, '$1\n')
      .replace(/([^\n])\s+(?=(?:ans|answer|correct(?:\s*answer)?)\s*[:\-\.]\s*)/gi, '$1\n')
      .replace(/([^\n])\s+(?=(?:explanation|exp|solution|note)\s*[:\-\.]\s*)/gi, '$1\n');
  }

  /**
   * Parses raw text into { questions: [...], errors: [...] }.
   */
  function parseMcqText(rawText) {
    const cleaned = String(rawText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .trim();

    if (!cleaned) {
      return { questions: [], errors: [{ blockIndex: 0, snippet: '', reason: 'Input text is empty.' }] };
    }

    const { bodyText, answerKeyMap } = splitAnswerKeySection(cleaned);

    // Split text into question blocks using lines starting with numbering: "1.", "1)", "Q1.", "Q.1:", "Question 1."
    const qStartRe = /^(?:question\s+|q\.?\s*no\.?\s*|q\.?\s*)?(\d{1,4})\s*[\.\)\:\-]\s+(.+)/i;
    const rawLines = bodyText.split('\n');

    const blocks = [];
    let current = null;

    for (const rawLine of rawLines) {
      const line = rawLine.trim();
      if (!line) continue;

      const m = qStartRe.exec(line);
      if (m) {
        if (current) blocks.push(current);
        current = { qNum: String(Number(m[1])), lines: [m[2].trim()], rawStart: line };
      } else if (current) {
        current.lines.push(line);
      }
    }
    if (current) blocks.push(current);

    // Fallback: if no numbered questions were found, try splitting by blank lines
    if (blocks.length === 0) {
      const chunks = bodyText.split(/\n{2,}/).map((c) => c.trim()).filter(Boolean);
      chunks.forEach((chunk, idx) => {
        blocks.push({ qNum: String(idx + 1), lines: chunk.split('\n').map((l) => l.trim()).filter(Boolean), rawStart: chunk.slice(0, 80) });
      });
    }

    const questions = [];
    const errors = [];

    blocks.forEach((block, idx) => {
      const expanded = expandInlineOptions(block.lines.join('\n')).split('\n').map((l) => l.trim()).filter(Boolean);

      const questionParts = [];
      const options = { A: '', B: '', C: '', D: '' };
      let correctAnswer = '';
      const explanationParts = [];
      let inExplanation = false;
      let lastOptionKey = null;

      const optRe = /^(\*)?\s*[\(\[]?([A-Da-d])[\)\]\.\:\-]\s+(.+)$/;
      const ansRe = /^(?:ans|answer|correct(?:\s*answer)?)\s*[:\-\.]?\s*[\(\[]?([A-Da-d])[\)\]]?\b(?:\s*[-–\.]\s*(.*))?$/i;
      const expRe = /^(?:explanation|exp|solution|note|reason)\s*[:\-\.]\s*(.+)$/i;

      for (const line of expanded) {
        // Explanation line
        const expMatch = expRe.exec(line);
        if (expMatch) {
          inExplanation = true;
          explanationParts.push(expMatch[1].trim());
          continue;
        }
        if (inExplanation) {
          explanationParts.push(line);
          continue;
        }

        // Answer line
        const ansMatch = ansRe.exec(line);
        if (ansMatch) {
          correctAnswer = ansMatch[1].toUpperCase();
          if (ansMatch[2] && ansMatch[2].trim()) {
            explanationParts.push(ansMatch[2].trim());
          }
          continue;
        }

        // Option line (only accept if we already have some question text or we're inside options)
        const optMatch = optRe.exec(line);
        if (optMatch && (questionParts.length > 0 || lastOptionKey !== null)) {
          const isMarked = Boolean(optMatch[1]);
          const key = optMatch[2].toUpperCase();
          let optText = optMatch[3].trim();

          // Detect leading/trailing correct marker like "*", "[correct]", or "(correct)"
          if (/^\s*\*\s*/.test(optText)) {
            correctAnswer = key;
            optText = optText.replace(/^\s*\*\s*/, '').trim();
          } else if (/\s*(?:\*|\[correct\]|\(correct\))\s*$/i.test(optText)) {
            correctAnswer = key;
            optText = optText.replace(/\s*(?:\*|\[correct\]|\(correct\))\s*$/i, '').trim();
          } else if (isMarked) {
            correctAnswer = key;
          }

          options[key] = optText;
          lastOptionKey = key;
          continue;
        }

        // Continuation line
        if (lastOptionKey && options[lastOptionKey]) {
          options[lastOptionKey] += ' ' + line;
        } else {
          questionParts.push(line);
        }
      }

      // Check fallback Answer Key map
      if (!correctAnswer && answerKeyMap.has(block.qNum)) {
        correctAnswer = answerKeyMap.get(block.qNum);
      }

      const questionText = questionParts.join(' ').trim();
      const missingOptions = ['A', 'B', 'C', 'D'].filter((k) => !options[k]);
      const normalized = normalizeText(questionText);

      if (!questionText || questionText.length < 4) {
        errors.push({
          blockIndex: idx + 1,
          qNum: block.qNum,
          snippet: block.lines.join(' ').slice(0, 120),
          reason: 'Question text is missing or too short.'
        });
        return;
      }

      if (missingOptions.length > 0) {
        errors.push({
          blockIndex: idx + 1,
          qNum: block.qNum,
          snippet: `${questionText.slice(0, 90)}...`,
          reason: `Missing option(s): ${missingOptions.join(', ')}`
        });
        return;
      }

      if (!['A', 'B', 'C', 'D'].includes(correctAnswer)) {
        errors.push({
          blockIndex: idx + 1,
          qNum: block.qNum,
          snippet: `${questionText.slice(0, 90)}...`,
          reason: 'Correct answer not detected (add "Ans: B" or mark option with *).'
        });
        return;
      }

      questions.push({
        qNum: block.qNum,
        text: questionText,
        normalizedText: normalized,
        fingerprint: computeFingerprint(normalized),
        options,
        correctAnswer,
        explanation: explanationParts.join(' ').trim()
      });
    });

    return { questions, errors };
  }

  // =========================================================================
  // 6. Staging Duplicate Classifier (Exact & Near-Duplicate Detection)
  // =========================================================================

  const NEAR_DUPLICATE_THRESHOLD = 0.80;

  /**
   * Classifies incoming parsed questions against existing IndexedDB questions
   * AND earlier items in the same upload batch.
   */
  function classifyForStaging(incomingQuestions, existingQuestions, meta) {
    const fpIndex = new Map();
    for (const eq of existingQuestions) {
      const fp = eq.fingerprint || computeFingerprint(eq.normalizedText || normalizeText(eq.text));
      if (!fpIndex.has(fp)) fpIndex.set(fp, []);
      fpIndex.get(fp).push(eq);
    }

    const newItems = [];
    const duplicates = [];

    for (const inc of incomingQuestions) {
      const norm = inc.normalizedText || normalizeText(inc.text);
      const fp = inc.fingerprint || computeFingerprint(norm);
      const enriched = {
        ...inc,
        normalizedText: norm,
        fingerprint: fp,
        chapterId: Number(meta.chapterId),
        writerId: meta.writerId,
        writerName: meta.writerName,
        sourceFile: meta.sourceFile,
        importedAt: meta.importedAt || new Date().toISOString()
      };

      // 1. Exact fingerprint match
      const exactList = fpIndex.get(fp);
      if (exactList && exactList.length > 0) {
        duplicates.push({
          stagingId: `stg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          matchType: 'exact',
          similarity: 100,
          existing: exactList[0],
          incoming: enriched,
          action: 'skip' // sensible default
        });
        continue;
      }

      // 2. Near-duplicate check across existing questions
      let bestMatch = null;
      let bestSim = 0;
      for (const eq of existingQuestions) {
        const eqNorm = eq.normalizedText || normalizeText(eq.text);
        const sim = computeSimilarity(norm, eqNorm);
        if (sim >= NEAR_DUPLICATE_THRESHOLD && sim > bestSim) {
          bestSim = sim;
          bestMatch = eq;
        }
      }

      if (bestMatch) {
        duplicates.push({
          stagingId: `stg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          matchType: 'near',
          similarity: Math.round(bestSim * 100),
          existing: bestMatch,
          incoming: enriched,
          action: 'skip'
        });
      } else {
        // Also track against already-accepted items in this batch
        let batchDup = null;
        let batchSim = 0;
        for (const prev of newItems) {
          if (prev.incoming.fingerprint === fp) {
            batchDup = prev.incoming;
            batchSim = 1;
            break;
          }
          const sim = computeSimilarity(norm, prev.incoming.normalizedText);
          if (sim >= NEAR_DUPLICATE_THRESHOLD && sim > batchSim) {
            batchSim = sim;
            batchDup = prev.incoming;
          }
        }

        if (batchDup) {
          duplicates.push({
            stagingId: `stg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            matchType: batchSim === 1 ? 'exact-batch' : 'near-batch',
            similarity: Math.round(batchSim * 100),
            existing: { ...batchDup, id: null, sourceFile: `${batchDup.sourceFile} (same batch)` },
            incoming: enriched,
            action: 'skip'
          });
        } else {
          newItems.push({
            stagingId: `stg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            incoming: enriched,
            include: true
          });
        }
      }
    }

    return { newItems, duplicates };
  }

  global.CivilParsers = {
    normalizeText,
    computeFingerprint,
    computeSimilarity,
    extractTextFromDocx,
    extractTextFromPdf,
    parseMcqText,
    classifyForStaging,
    NEAR_DUPLICATE_THRESHOLD
  };
})(window);
