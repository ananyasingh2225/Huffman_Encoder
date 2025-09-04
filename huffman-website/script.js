// Huffman Tree Node
class Node {
  constructor(char, freq, left = null, right = null) {
    this.char = char;
    this.freq = freq;
    this.left = left;
    this.right = right;
  }
}

// Build frequency map from text
function buildFrequencyMap(text) {
  const freqMap = new Map();
  for (const char of text) {
    freqMap.set(char, (freqMap.get(char) || 0) + 1);
  }
  return freqMap;
}

// Build Huffman tree
function buildHuffmanTree(freqMap) {
  const pq = [];
  for (const [char, freq] of freqMap) {
    pq.push(new Node(char, freq));
  }
  pq.sort((a, b) => a.freq - b.freq);

  while (pq.length > 1) {
    const left = pq.shift();
    const right = pq.shift();
    const merged = new Node(null, left.freq + right.freq, left, right);
    pq.push(merged);
    pq.sort((a, b) => a.freq - b.freq);
  }
  return pq[0];
}

// Generate Huffman codes
function generateCodes(node, prefix = "", codes = new Map()) {
  if (node.char !== null) {
    codes.set(node.char, prefix);
  } else {
    generateCodes(node.left, prefix + "0", codes);
    generateCodes(node.right, prefix + "1", codes);
  }
  return codes;
}

// Encode text
function encodeText(text, codes) {
  let encoded = "";
  for (const char of text) {
    encoded += codes.get(char);
  }
  return encoded;
}

// Decode binary string
function decodeText(encoded, root) {
  let decoded = "";
  let node = root;
  for (const bit of encoded) {
    if (bit === "0") {
      node = node.left;
    } else {
      node = node.right;
    }
    if (node.char !== null) {
      decoded += node.char;
      node = root;
    }
  }
  return decoded;
}

// Handle file upload and encoding
document.getElementById("encodeBtn").addEventListener("click", () => {
  const fileInput = document.getElementById("encodeFileInput");
  const file = fileInput.files[0];
  if (!file) {
    alert("Please select a .txt file to encode.");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const freqMap = buildFrequencyMap(text);
    const root = buildHuffmanTree(freqMap);
    const codes = generateCodes(root);
    const encoded = encodeText(text, codes);

    // Serialize frequency map as JSON string
    const freqMapObj = {};
    for (const [char, freq] of freqMap.entries()) {
      freqMapObj[char] = freq;
    }
    const freqMapStr = JSON.stringify(freqMapObj);
    const freqMapBytes = new TextEncoder().encode(freqMapStr);
    const freqMapLength = freqMapBytes.length;

    // Convert encoded string to binary data
    const encodedBitsLength = encoded.length;
    const encodedBytes = new Uint8Array(Math.ceil(encodedBitsLength / 8));
    for (let i = 0; i < encodedBitsLength; i += 8) {
      const byte = encoded.substr(i, 8).padEnd(8, "0");
      encodedBytes[i / 8] = parseInt(byte, 2);
    }

    // Create final buffer: 4 bytes length of freqMap + freqMapBytes + encodedBytes
    const buffer = new Uint8Array(4 + freqMapLength + encodedBytes.length);
    // Store freqMap length as 4 bytes big endian
    buffer[0] = (freqMapLength >> 24) & 0xff;
    buffer[1] = (freqMapLength >> 16) & 0xff;
    buffer[2] = (freqMapLength >> 8) & 0xff;
    buffer[3] = freqMapLength & 0xff;
    // Store freqMap bytes
    buffer.set(freqMapBytes, 4);
    // Store encoded bytes
    buffer.set(encodedBytes, 4 + freqMapLength);

    // Calculate compression ratio
    const originalSize = new TextEncoder().encode(text).length;
    const encodedSize = buffer.length;
    const compressionRatio = (encodedSize / originalSize).toFixed(2);

    // Download the encoded file
    const blob = new Blob([buffer], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(".txt", ".huf");
    a.click();
    URL.revokeObjectURL(url);
    const compressionPercent = ((1 - encodedSize / originalSize) * 100).toFixed(
      2
    );
    document.getElementById("originalSize").innerText = originalSize;
    document.getElementById("compressedSize").innerText = encodedSize;
    document.getElementById("compressionPercent").innerText =
      compressionPercent;
  };
  reader.readAsText(file);
});

// Handle file upload and decoding
document.getElementById("decodeBtn").addEventListener("click", () => {
  const fileInput = document.getElementById("decodeFileInput");
  const file = fileInput.files[0];
  if (!file) {
    alert("Please select a .huf file to decode.");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const uint8Array = new Uint8Array(e.target.result);

    // Read freqMap length from first 4 bytes (big endian)
    const freqMapLength =
      (uint8Array[0] << 24) |
      (uint8Array[1] << 16) |
      (uint8Array[2] << 8) |
      uint8Array[3];

    // Read freqMap bytes and decode JSON string
    const freqMapBytes = uint8Array.slice(4, 4 + freqMapLength);
    const freqMapStr = new TextDecoder().decode(freqMapBytes);
    const freqMapObj = JSON.parse(freqMapStr);

    // Rebuild freqMap Map object
    const freqMap = new Map();
    for (const char in freqMapObj) {
      freqMap.set(char, freqMapObj[char]);
    }

    // Rebuild Huffman tree
    const root = buildHuffmanTree(freqMap);

    // Read encoded bytes
    const encodedBytes = uint8Array.slice(4 + freqMapLength);

    // Convert encoded bytes to binary string
    let encoded = "";
    for (const byte of encodedBytes) {
      encoded += byte.toString(2).padStart(8, "0");
    }

    // Decode text
    const decoded = decodeText(encoded, root);

    // Download decoded text file
    const blob = new Blob([decoded], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(".huf", ".txt");
    a.click();
    URL.revokeObjectURL(url);
  };
  reader.readAsArrayBuffer(file);
});
